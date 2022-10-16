<template>
    <el-dialog
        :title="!dataForm.id ? '新增' : '修改'"
        :close-on-click-modal="false"
        :visible.sync="visible">
        <el-form :model="dataForm" :rules="dataRule" ref="dataForm" @keyup.enter.native="dataFormSubmit()" label-width="80px">
            <el-form-item label="角色名称" prop="roleName">
                <el-input v-model="dataForm.roleName" placeholder="角色名称"></el-input>
            </el-form-item>
            <el-form-item label="备注" prop="remark">
                <el-input v-model="dataForm.remark" placeholder="备注"></el-input>
            </el-form-item>
            <el-form-item size="mini" label="授权">
                <el-tree
                  :data="menuList"
                  :props="menuListTreeProps"
                  node-key="id"
                  ref="menuListTree"
                  :default-expand-all="true"
                  show-checkbox>
                </el-tree>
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
export default {
    data () {
        return {
            visible: false,
            menuList: [],
            menuListTreeProps: {
                label: 'name',
                children: 'children'
            },
            dataForm: {
                id: 0,
                roleName: '',
                remark: ''
            },
            dataRule: {
                roleName: [
                    { required: true, message: '角色名称不能为空', trigger: 'blur' }
                ]
            },
            tempKey: -666666 // 临时key, 用于解决tree半选中状态项不能传给后台接口问题. # 待优化
        }
    },
    methods: {
        init (id) {
            this.dataForm.id = id || 0
            this.$http.request('sys_menu_me', {}, false, true).then(({data}) => {
                data.forEach(v => {
                    if (v.parent.constructor === Object) {
                      v.parent = v.parent.id || 0
                    }
                })
                this.menuList = treeDataTranslate(data, 'id', 'parent')
            }).then(() => {
                this.visible = true
                this.$nextTick(() => {
                    this.$refs['dataForm'].resetFields()
                    this.$refs.menuListTree.setCheckedKeys([])
                })
            }).then(() => {
                if (this.dataForm.id) {
                    this.$http.request(['sys_role_info', this.dataForm.id], {}, false, true).then(({data}) => {
                        if (data) {
                            this.dataForm.roleName = data.roleName
                            this.dataForm.remark = data.remark
                            let menuItems = treeDataTranslate(data.menus, 'id', 'parent')
                            let menuIdList = this.handleGetIds(menuItems)
                            this.$refs.menuListTree.setCheckedKeys(menuIdList)
                        }
                    })
                }
            })
        },
        handleGetIds(items) {
            let ids = []
            if (items && items.length > 0) {
                items.forEach(v => {
                    if (v.children) {
                        let cids = this.handleGetIds(v.children)
                        ids.push(...cids)
                    } else {
                        ids.push(v.id)
                    }
                })
            }
            return ids
        },
        // 表单提交
        dataFormSubmit () {
            this.$refs['dataForm'].validate((valid) => {
                if (valid) {
                    let submitData = {
                        roleId: this.dataForm.id || undefined,
                        roleName: this.dataForm.roleName,
                        remark: this.dataForm.remark,
                        menus: [].concat(this.$refs.menuListTree.getCheckedKeys(), [this.tempKey], this.$refs.menuListTree.getHalfCheckedKeys())
                    }
                    if (this.dataForm.id) {
                        this.$http.request(['sys_role_update', this.dataForm.id], submitData, false, true).then(({data}) => {
                            if (data && data.id) {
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
                        this.$http.request('sys_role_save', submitData, false, true).then(({data}) => {
                            if (data && data.id) {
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
