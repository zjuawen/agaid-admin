<template>
    <div class="mod-menu">
        <el-table
            :data="integrals"
            border
            style="width: 100%;">
            <el-table-column prop="value" align="center" label="类型" width="200" :show-overflow-tooltip="true" />
            <el-table-column prop="target" align="center" label="积分" width="200" />
            <el-table-column prop="remark" align="center" label="描述" :show-overflow-tooltip="true" />
            <el-table-column fixed="right" header-align="center" align="center" width="160" label="操作">
                <template slot-scope="scope">
                    <el-button v-if="isAuth('professor:edit')" type="text" size="small" @click="handleShowEdit(scope)">修改</el-button>
                </template>
            </el-table-column>
        </el-table>
        <el-dialog
            title="修改"
            width="40%"
            :close-on-click-modal="false"
            :visible.sync="showEdit">
            <el-form :model="dataForm" :rules="dataRule" ref="dataForm" @keyup.enter.native="dataFormSubmit()" label-width="100px">
              <el-form-item label="类型：">
                {{dataForm.value}}
              </el-form-item>
              <el-form-item label="获得积分：" prop="target">
                <el-input-number v-model="dataForm.target":min="0" label="获得积分"></el-input-number>
              </el-form-item>
              <el-form-item label="描述：" prop="remark">
                <el-input v-model="dataForm.remark" placeholder="描述"></el-input>
              </el-form-item>
            </el-form>
            <span slot="footer" class="dialog-footer">
              <el-button @click="showEdit = false">取消</el-button>
              <el-button type="primary" @click="dataFormSubmit()">确定</el-button>
            </span>
        </el-dialog>
    </div>
</template>

<script>
import { base } from '@/mixins/base'
import { treeDataTranslate } from '@/utils'
export default {
    mixins: [ base ],
    data () {
        return {
            showEdit: false,
            integrals: [],
            dataForm: {},
            dataRule: {
                target: [
                    { required: true, message: '获得积分不能为空', trigger: 'blur' }
                ]
            }
        }
    },
    components: {
    },
    created () {
        this.handleFetchData()
    },
    activated () {
    },
    methods: {
        handleFetchData() {
            this.getDataDict(['integral_type'], () => {
                let items = this.getDictByClassName('integral_type')
                this.$set(this, 'integrals', items)
            })
        },
        handleShowEdit(item) {
            this.dataForm = JSON.parse(JSON.stringify(item.row));
            this.showEdit = true
        },
        dataFormSubmit() {
            let submitData = JSON.parse(JSON.stringify(this.dataForm));
            submitData.target = submitData.target+''
            this.$http.request(['dict_update', this.dataForm.id], submitData, false).then(({data}) => {
                if (data && data.id) {
                    this.$message.success('保存成功')
                    this.handleFetchData()
                    this.$set(this, 'showEdit', false)
                } else {
                    this.$message.error(data.msg)
                }
            })
        }
    }
}
</script>
