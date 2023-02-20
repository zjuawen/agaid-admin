<template>
    <el-dialog
        z-index="2001"
        width="500px"
        custom-class="detail-dialog flex flex-col"
        title="详情"
        :visible.sync="visible">
        <el-form label-width="100px" ref="dataForm">
            <el-form-item label="物品名称：" class="wl-margin-0">
                {{dataForm.goods.name}}
            </el-form-item>
            <el-form-item label="消耗积分：" class="wl-margin-0">
                {{dataForm.integral}}
            </el-form-item>
            <el-form-item label="微信昵称：" class="wl-margin-0">
                {{dataForm.customer.nickname}}
            </el-form-item>
            <el-form-item label="联系人：" prop="username" class="wl-margin-0">
                {{dataForm.username}}
            </el-form-item>
            <el-form-item label="联系电话：" prop="phone" class="wl-margin-0">
                {{dataForm.phone}}
            </el-form-item>
            <el-form-item label="收货地址：" prop="region" class="wl-margin-0">
                {{dataForm.region}} {{dataForm.address}}
            </el-form-item>
            <el-form-item label="物流名称：" prop="shipping_name" class="wl-margin-0">
                {{dataForm.shipping_name}}
            </el-form-item>
            <el-form-item label="物流单号：" prop="shipping_code" class="wl-margin-0">
                {{dataForm.shipping_code}}
            </el-form-item>
        </el-form>
    </el-dialog>
</template>

<script>
import { base } from '@/mixins/base'
export default {
    name: 'record-detail',
    mixins: [ base ],
    data() {
        return {
            visible: false,
            loading: false,
            dataForm: {
                goods: {}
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
                this.$http.request(['exchangeorders_info', this.dataForm.id], {}, false, true).then(({data}) => {
                    if (data) {
                        this.dataForm = data
                    }
                }).finally(() => {
                    this.$set(this, 'loading', false)
                })
            }
        },
    }
}
</script>
<style lang="scss" scoped>
    
</style>
