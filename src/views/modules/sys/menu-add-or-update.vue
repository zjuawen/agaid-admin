<template>
  <el-dialog
    :title="!dataForm.id ? '新增' : '修改'"
    :close-on-click-modal="false"
    :visible.sync="visible">
    <el-form :model="dataForm" :rules="dataRule" ref="dataForm" @keyup.enter.native="dataFormSubmit()" label-width="80px">
      <el-form-item label="类型" prop="type">
        <el-radio-group v-model="dataForm.type">
          <el-radio v-for="(type, index) in dataForm.typeList" :label="index" :key="index">{{ type }}</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item :label="dataForm.typeList[dataForm.type] + '名称'" prop="name">
        <el-input v-model="dataForm.name" :placeholder="dataForm.typeList[dataForm.type] + '名称'"></el-input>
      </el-form-item>
      <el-form-item label="上级菜单" prop="parentName">
        <el-popover
          ref="menuListPopover"
          placement="bottom-start"
          v-model="showMenu"
          trigger="click">
          <el-tree
            style="height: 400px;"
            class="w-200 flow-y-auto"
            :data="menuList"
            :props="menuListTreeProps"
            node-key="id"
            ref="menuListTree"
            @current-change="menuListTreeCurrentChangeHandle"
            :default-expand-all="true"
            :highlight-current="true"
            :expand-on-click-node="false">
          </el-tree>
        </el-popover>
        <el-input v-model="dataForm.parentName" v-popover:menuListPopover :readonly="true" placeholder="点击选择上级菜单" class="menu-list__input"></el-input>
      </el-form-item>
      <el-form-item v-if="dataForm.type === 1" label="菜单路由" prop="url">
        <el-input v-model="dataForm.url" placeholder="菜单路由"></el-input>
      </el-form-item>
      <el-form-item v-if="dataForm.type !== 0" label="授权标识" prop="perms">
        <el-input v-model="dataForm.perms" placeholder="多个用逗号分隔, 如: user:list,user:create"></el-input>
      </el-form-item>
      <el-form-item v-if="dataForm.type !== 2" label="排序号" prop="orderNum">
        <el-input-number v-model="dataForm.orderNum" controls-position="right" :min="0" label="排序号"></el-input-number>
      </el-form-item>
      <el-form-item v-if="dataForm.type !== 2" label="菜单图标" prop="icon">
        <el-row>
          <el-col :span="22">
            <el-popover
              ref="iconListPopover"
              placement="bottom-start"
              trigger="click"
              popper-class="mod-menu__icon-popover">
              <div class="mod-menu__icon-inner">
                <div class="mod-menu__icon-list">
                  <el-button
                    v-for="(item, index) in iconList"
                    :key="index"
                    @click="iconActiveHandle(item)"
                    :class="{ 'is-active': item === dataForm.icon }">
                    <icon-svg :name="item"></icon-svg>
                  </el-button>
                </div>
              </div>
            </el-popover>
            <el-input v-model="dataForm.icon" v-popover:iconListPopover :readonly="true" placeholder="菜单图标名称" class="icon-list__input"></el-input>
          </el-col>
          <el-col :span="2" class="icon-list__tips">
            <el-tooltip placement="top" effect="light">
              <div slot="content">全站推荐使用SVG Sprite, 详细请参考:<a href="//github.com/daxiongYang/renren-fast-vue/blob/master/src/icons/index.js" target="_blank">icons/index.js</a>描述</div>
              <i class="el-icon-warning"></i>
            </el-tooltip>
          </el-col>
        </el-row>
      </el-form-item>
    </el-form>
    <span slot="footer" class="dialog-footer">
      <el-button @click="visible = false">取消</el-button>
      <el-button type="primary" @click="dataFormSubmit()">确定</el-button>
    </span>
  </el-dialog>
</template>

<script>
import { treeDataTranslate } from '@/utils'
import Icon from '@/icons'
export default {
    data () {
        var validateUrl = (rule, value, callback) => {
            if (this.dataForm.type === 1 && !/\S/.test(value)) {
                callback(new Error('菜单URL不能为空'))
            } else {
                callback()
            }
        }
        return {
            visible: false,
            showMenu: false,
            dataForm: {
                id: 0,
                type: 1,
                typeList: ['目录', '菜单', '按钮'],
                name: '',
                parent: 0,
                parentName: '',
                url: '',
                perms: '',
                orderNum: 0,
                icon: '',
                iconList: []
            },
            dataRule: {
                name: [
                    { required: true, message: '菜单名称不能为空', trigger: 'blur' }
                ],
                parentName: [
                    { required: true, message: '上级菜单不能为空', trigger: 'change' }
                ],
                url: [
                    { validator: validateUrl, trigger: 'blur' }
                ]
            },
            menuList: [],
            menuListTreeProps: {
                label: 'name',
                children: 'children'
            }
        }
    },
    created () {
        this.iconList = Icon.getNameList()
    },
    methods: {
        init (id) {
            this.dataForm.id = id || 0
            this.$http.request('sys_menu', {type_in: [0, 1], _sort: 'orderNum:ASC'}, false, true).then(({data}) => {
                data.unshift({
                    id: 0,
                    parentId: 0,
                    parent: 0,
                    parentName: null,
                    name: "一级菜单",
                    url: null,
                    perms: null,
                    type: null,
                    icon: null,
                    orderNum: null,
                    open: true,
                    list: null
                })
                data.forEach(v => {
                  v.parentId = (v.parent&&v.parent.id) ? v.parent.id : 0
                })
                this.menuList = treeDataTranslate(data, 'id')
            }).then(() => {
                this.visible = true
                this.$nextTick(() => {
                    this.$refs['dataForm'].resetFields()
                })
            }).then(() => {
                if (!this.dataForm.id) {
                    // 新增
                    this.menuListTreeSetCurrentNode()
                } else {
                    // 修改
                    this.$http.request(['sys_menu_info', this.dataForm.id]).then(({data}) => {
                        this.dataForm.id = data.id
                        this.dataForm.type = data.type
                        this.dataForm.name = data.name
                        this.dataForm.parent = (data.parent&&data.parent.id)?data.parent:0
                        this.dataForm.url = data.url
                        this.dataForm.perms = data.perms
                        this.dataForm.orderNum = data.orderNum
                        this.dataForm.icon = data.icon
                        this.menuListTreeSetCurrentNode()
                    })
                }
            })
        },
        // 菜单树选中
        menuListTreeCurrentChangeHandle (data, node) {
            this.dataForm.parent = data.id
            this.dataForm.parentName = data.name
            this.showMenu = false
        },
        // 菜单树设置当前选中节点
        menuListTreeSetCurrentNode () {
            this.$refs.menuListTree.setCurrentKey(this.dataForm.parent)
            this.dataForm.parentName = (this.$refs.menuListTree.getCurrentNode() || {})['name']
        },
        // 图标选中
        iconActiveHandle (iconName) {
            this.dataForm.icon = iconName
        },
        // 表单提交
        dataFormSubmit () {
            this.$refs['dataForm'].validate((valid) => {
                if (valid) {
                    let submitData = {
                        'type': this.dataForm.type,
                        'name': this.dataForm.name,
                        'parent': this.dataForm.parent,
                        'url': this.dataForm.url,
                        'perms': this.dataForm.perms,
                        'orderNum': this.dataForm.orderNum,
                        'icon': this.dataForm.icon
                    }
                    if (this.dataForm.id) {
                        this.$http.request(['sys_menu_update', this.dataForm.id], submitData, false, true).then(({data}) => {
                            if (data) {
                                this.$message({
                                    message: '操作成功',
                                    type: 'success',
                                    duration: 1500,
                                    onClose: () => {
                                        this.visible = false
                                        this.$emit('refreshDataList')
                                    }
                                })
                            } else {
                                this.$message.error(data.msg)
                            }
                        })
                    } else {
                        this.$http.request('sys_menu_save', submitData, false, true).then(({data}) => {
                            if (data) {
                                this.$message({
                                    message: '操作成功',
                                    type: 'success',
                                    duration: 1500,
                                    onClose: () => {
                                        this.visible = false
                                        this.$emit('refreshDataList')
                                    }
                                })
                            } else {
                                this.$message.error(data.msg)
                            }
                        })
                    }
                }
            })
        }
    }
}
</script>

<style lang="scss">
  .mod-menu {
    .menu-list__input,
    .icon-list__input {
       > .el-input__inner {
        cursor: pointer;
      }
    }
    &__icon-popover {
      width: 458px;
      overflow: hidden;
    }
    &__icon-inner {
      width: 478px;
      max-height: 258px;
      overflow-x: hidden;
      overflow-y: auto;
    }
    &__icon-list {
      width: 458px;
      padding: 0;
      margin: -8px 0 0 -8px;
      > .el-button {
        padding: 8px;
        margin: 8px 0 0 8px;
        > span {
          display: inline-block;
          vertical-align: middle;
          width: 18px;
          height: 18px;
          font-size: 18px;
        }
      }
    }
    .icon-list__tips {
      font-size: 18px;
      text-align: center;
      color: #e6a23c;
      cursor: pointer;
    }
  }
</style>
