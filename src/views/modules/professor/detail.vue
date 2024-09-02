<template>
    <el-dialog
        z-index="2001"
        width="500px"
        custom-class="detail-dialog flex flex-col"
        title="详情"
        :visible.sync="visible">
        <div class="wl-padding-horizontal-xs">
            <div class="flex flex-ai-center">
                <img v-if="dataForm.image" class="avatar w-60 wl-margin-right-xs box-round border-all" :src="attachmentPath+dataForm.image.id" />
                <div class="flex-main">
                    <div class="text-bold text-h3">{{dataForm.name}}</div>
                    <div class="text-h5 color-gray wl-margin-top-xs">电话：{{dataForm.phone||'-'}} · 职称：{{dataForm.jtitle||'-'}}</div>
                    <div class="text-h5 color-gray wl-margin-top-xs">所在单位：{{dataForm.unit||'-'}}</div>
                </div>
            </div>
            <div class="wl-margin-top-sm header">专长</div>
            <div class="wl-margin-top-sm wl-padding-left-xs">{{dataForm.specialty||'无'}}</div>
            <div class="wl-margin-top-sm header">简介</div>
            <div class="wl-margin-top-sm wl-padding-left-xs">{{dataForm.description||'无'}}</div>
        </div>
    </el-dialog>
</template>

<script>
import { base } from '@/mixins/base'
export default {
    name: 'professor-detail',
    mixins: [ base ],
    data() {
        return {
            visible: false,
            loading: false,
            dataForm: {
                author: {}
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
                this.$http.request(['professors_info', this.dataForm.id], {}, false, true).then(({data}) => {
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
    .header {
        border-left:4px solid #3E8EF7;
        padding-left: 6px;
        font-weight: bold;
    }
</style>
