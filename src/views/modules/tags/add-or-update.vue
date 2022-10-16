<template>
    <el-dialog
        :title="title"
        :close-on-click-modal="false"
        :visible.sync="visible">
        <el-form :model="dataForm" :rules="dataRule" label-position="top" ref="dataForm" @keyup.enter.native="dataFormSubmit()">
            <el-form-item label="名称" prop="value">
                <el-input v-model="dataForm.value" placeholder="标签名称"></el-input>
            </el-form-item>
            <el-form-item label="排序" prop="sort">
                <el-input v-model="dataForm.sort" placeholder="排序，从小到大，默认100"></el-input>
            </el-form-item>
            <el-form-item label="描述" prop="remark">
                <el-input v-model="dataForm.remark" type="textarea" :rows="6" placeholder="描述"></el-input>
            </el-form-item>
        </el-form>

        <span slot="footer" class="dialog-footer">
            <el-button @click="visible = false">取消</el-button>
            <el-button type="primary" @click="dataFormSubmit()" :loading="submitLoading">确定</el-button>
        </span>
    </el-dialog>
</template>

<script>
import { getUUID, treeDataTranslate } from '@/utils'
import { base } from '@/mixins/base'
export default {
    mixins: [ base ],
    inject: [ 'tabsCloseCurrentHandle' ],
    components: {  },
    data () {
        return {
            visible: false,
            loading: true,
            submitLoading: false,
            title: '',
            dataForm: {
                id: 0,
                name: '',
                type: '',
                value: '',
                sort: 100,
                remark: '',
            },
            dataRule: {
                value: [
                    { required: true, message: '标签名称不能为空', trigger: 'blur' }
                ],
                content: [
                    { required: true, message: '简介不能为空', trigger: 'blur' }
                ]
            }
        }
    },
    computed: {
    },
    created () {
    },
    activated () {
    },
    mounted () {
    },
    methods: {
        init(id) {
            this.loading = true
            this.handleInit(id)
            this.visible = true
        },
        // 获取详情
        handleInit (id) {
            if (id) {
                this.title = '修改标签'
                this.$http.request(['tags_info', id], {}, false, true).then(({data}) => {
                    if (data) {
                        this.dataForm = data
                    }
                }).finally(() => {
                    this.$set(this, 'loading', false)
                })
            } else {
                this.title = '新增标签'
                this.dataForm = {
                    id: 0,
                    name: '',
                    type: '',
                    value: '',
                    sort: 100,
                    remark: '',
                }
                this.$nextTick(() => {
                    this.$refs['dataForm'].resetFields()
                    this.loading = false
                    console.log(this.dataForm)
                })
            }
        },
        // 表单提交
        dataFormSubmit () {
            if (this.submitLoading) {
                return
            }
            this.$refs['dataForm'].validate((valid) => {
                if (valid) {
                    let submitData = JSON.parse(JSON.stringify(this.dataForm))
                    if (!submitData.sort) {
                        submitData.sort = 100
                    }
                    if (!submitData.name) {
                        submitData.name = '标签'
                    }
                    if (!submitData.type) {
                        submitData.type = 'tags_all'
                    }
                    this.submitLoading = true
                    if (submitData.id) {
                        this.$http.request(['tags_update', submitData.id], submitData, false, true).then(({data}) => {
                            if (data && data.id) {
                                this.$message.success('保存成功')
                                this.$set(this, 'visible', false)
                                this.$emit('refreshDataList')
                            } else {
                                this.$message.error(data.msg)
                            }
                        }).finally(() => {
                            this.$set(this, 'submitLoading', false)
                        })
                    } else {
                        delete submitData['id']
                        if (!submitData.name) {
                            submitData.name = '标签'
                        }
                        if (!submitData.type) {
                            submitData.type = 'tags_all'
                        }
                        this.$http.request('tags_save', submitData, false, true).then(({data}) => {
                            if (data && data.id) {
                                this.$message.success('保存成功')
                                this.$set(this, 'visible', false)
                                this.$emit('refreshDataList')
                            } else {
                                this.$message.error(data.msg)
                            }
                        }).finally(() => {
                            this.$set(this, 'submitLoading', false)
                        })
                    }
                }
            })
        }
    }
}
</script>
<style  scoped>

</style>