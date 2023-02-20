<template>
    <el-dialog
        z-index="2001"
        width="40%"
        custom-class="detail-dialog flex flex-col"
        title="编辑"
        :visible.sync="visible">
        <el-form :model="dataForm" :rules="dataRule" label-width="80px" ref="dataForm">
            <el-form-item label="物品名称">
                {{dataForm.goods.name}}
            </el-form-item>
            <el-form-item label="联系人" prop="username">
                <el-input v-model="dataForm.username" type="text" placeholder="联系人"></el-input>
            </el-form-item>
            <el-form-item label="电话" prop="phone">
                <el-input v-model="dataForm.phone" type="text" placeholder="电话"></el-input>
            </el-form-item>
            <el-form-item label="区域" prop="region">
                <el-input v-model="dataForm.region" type="text" placeholder="区域"></el-input>
            </el-form-item>
            <el-form-item label="详细地址" prop="address">
                <el-input v-model="dataForm.address" type="text" placeholder="详细地址"></el-input>
            </el-form-item>
            <el-form-item label="物流名称" prop="shipping_name">
                <el-input v-model="dataForm.shipping_name" type="text" placeholder="物流名称"></el-input>
            </el-form-item>
            <el-form-item label="物流单号" prop="shipping_code">
                <el-input v-model="dataForm.shipping_code" type="text" placeholder="物流单号"></el-input>
            </el-form-item>
        </el-form>
        <span slot="footer" class="dialog-footer">
            <el-button :loading="submitLoading" @click="visible = false">取消</el-button>
            <el-button type="primary" :loading="submitLoading" @click="dataFormSubmit()">确定</el-button>
        </span>
    </el-dialog>
</template>

<script>
import { base } from '@/mixins/base'
export default {
    name: 'news-detail',
    mixins: [ base ],
    data() {
        return {
            visible: false,
            loading: false,
            submitLoading: false,
            dataForm: {
                goods: {}
            },
            dataRule: {
                username: [
                    { required: true, message: '联系人不能为空', trigger: 'blur' }
                ],
                phone: [
                    { required: true, message: '电话不能为空', trigger: 'blur' }
                ],
                region: [
                    { required: true, message: '区域不能为空', trigger: 'blur' }
                ],
                address: [
                    { required: true, message: '详细地址不能为空', trigger: 'blur' }
                ]
            }
        }
    },
    computed: {
    },
    mounted () {
        this.$nextTick(() => {
        })
    },
    created () {
    },
    methods: {
        init (id) {
            this.dataForm.id = id || 0
            this.visible = true
            if (this.dataForm.id) {
                this.$http.request(['exchangeorders_info', this.dataForm.id], {}, false).then(({data}) => {
                    if (data) {
                        this.dataForm = data
                    }
                }).finally(() => {
                    this.$set(this, 'loading', false)
                })
            }
        },
        // 表单提交
        dataFormSubmit () {
            this.$refs['dataForm'].validate((valid) => {
                if (valid) {
                    let submitData = JSON.parse(JSON.stringify(this.dataForm))
                    if (submitData.id) {
                        this.$http.request(['exchangeorders_update', submitData.id], submitData, false).then(({data}) => {
                            if (data && data.id) {
                                this.$message.success('保存成功')
                                this.visible = false
                                this.$emit('refreshDataList')
                            } else {
                                this.$message.error(data.msg)
                            }
                        })
                    }
                }
            })
        },
    }
}
</script>
<style lang="scss" scoped>
    
</style>
