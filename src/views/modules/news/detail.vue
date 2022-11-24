<template>
    <el-dialog
        z-index="2001"
        width="500px"
        custom-class="detail-dialog flex flex-col"
        title="详情"
        :visible.sync="visible">
        <div class="wl-padding-horizontal-xs">
            <div class="text-bold text-center text-h3">
                {{dataForm.title}}
            </div>
            <div class="wl-margin-top-xs text-h4 color-gray text-center">
                {{dataForm.author&&dataForm.author.username||'-'}} · {{handleDateView(dataForm.created_at)||'-'}}
            </div>
            <div class="wl-margin-top-xs text-center">
                <el-tag size="mini">{{transDict('news_type', dataForm.type)}}</el-tag>
                <el-tag v-if="!dataForm.published_at" size="mini" type="warning" effect="dark">待发布</el-tag>
                <el-tag v-else size="mini" type="success" effect="dark">已发布</el-tag>
            </div>
            <div class="wl-margin-top-sm">{{dataForm.description}}</div>
            <div v-if="dataForm.type==1&&dataForm.image&&dataForm.image.id" class="wl-margin-top-xs">
                 <el-image class="wl-margin-right-xs box-radius" style="width: 100%; height: 200px" fit="cover" :src="attachmentPath+dataForm.image.id" :preview-src-list="[attachmentPath+dataForm.image.id]"></el-image>
            </div>
            <div v-if="dataForm.type==2&&dataForm.video&&dataForm.video.id" class="wl-margin-top-xs">
                <video class="wl-margin-right-xs video-file-box" controls="controls" style="width: 100%; height: 200px" :ref="'video_'+dataForm.video.id" :src="attachmentPath+dataForm.video.id" />
            </div>
            <div class="wl-margin-top-xs" style="overflow: hidden;word-break: break-word;min-height: 300px;" v-html="dataForm.content"></div>
            <div class="flex flex-ai-center wl-margin-top-sm">
                <div class="flex-main text-center">
                    <span class="text-h3">{{dataForm.view_count||0}}</span>
                    <div class="wl-margin-top-xs">浏览</div>
                </div>
                <div class="flex-main text-center">
                    <span class="text-h3">{{dataForm.up_count||0}}</span>
                    <div class="wl-margin-top-xs">点赞</div>
                </div>
                <div class="flex-main text-center">
                    <span class="text-h3">{{dataForm.collect_count||0}}</span>
                    <div class="wl-margin-top-xs">收藏</div>
                </div>
            </div>
        </div>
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
        this.getDataDict(['news_type'], () => {})
    },
    methods: {
        init (id) {
            this.dataForm.id = id || 0
            this.visible = true
            if (this.dataForm.id) {
                this.$http.request(['atnews_info', this.dataForm.id], {}, false, true).then(({data}) => {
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
