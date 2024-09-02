<template>
    <div class="mod-articles-new">
        <el-row :gutter="20">
            <el-form label-position="right" label-width="100px" class="flex" ref="dataForm" @keyup.enter.native="dataFormSubmit()">
                <el-col class="flex-main">
                    <el-card>
                        <div slot="header" class="clearfix">
                            <div class="text-bold text-center">{{dataForm.description}}</div>
                        </div>
                        <el-form-item label="帖子状态：">
                            <el-tag v-if="dataForm.is_delete" size="mini" type="danger" effect="dark">已删除</el-tag>
                            <template v-else>
                                <el-tooltip v-if="dataForm.state==2" class="item" effect="dark" :content="dataForm.auth_content" placement="top-start">
                                    <el-tag size="mini" :type="authStatusCls[dataForm.state]" effect="dark">{{transDict('auth_status', dataForm.state)}}</el-tag>
                                </el-tooltip>
                                <el-tag v-else size="mini" :type="authStatusCls[dataForm.state]" effect="dark">{{transDict('auth_status', dataForm.state)}}</el-tag>
                            </template>
                        </el-form-item>
                        <el-form-item label="帖子类型：">
                            {{transDict('article_type', dataForm.type)}}
                            <el-tooltip 
                                v-if="dataForm.type==2&&dataForm.professor&&dataForm.professor.id" 
                                effect="dark"
                                placement="right-start">
                                <div slot="content">
                                    <div>职称：{{dataForm.professor.jtitle||'-'}}</div>
                                    <div>专长：{{dataForm.professor.specialty||'-'}}</div>
                                    <div>所在单位：{{dataForm.professor.unit||'-'}}</div>
                                    <div>专家介绍：{{dataForm.professor.description}}</div>
                                </div>
                                <el-tag size="mini" type="primary" effect="dark" class="wl-margin-left-xs">{{dataForm.professor.name}}</el-tag>
                            </el-tooltip>
                        </el-form-item>
                        <!-- <el-form-item label="帖子描述：">{{dataForm.description}}</el-form-item> -->
                        <el-form-item label="帖子图片：">
                            <div v-if="dataForm.images&&dataForm.images.length>0" class="flex flex-ai-end">
                                 <el-image v-for="file in dataForm.images" class="wl-margin-right-xs box-radius" style="width: 60px; height: 60px" fit="cover" :src="attachmentPath+file.id" :preview-src-list="imagePreviewList"></el-image>
                            </div>
                            <span v-else>无</span>
                        </el-form-item>
                        <el-form-item label="帖子视频：">
                            <div v-if="dataForm.videos&&dataForm.videos.length>0" class="flex flex-ai-end">
                                <video v-for="file in dataForm.videos" class="wl-margin-right-xs video-file-box" style="width: 60px; height: 60px" :ref="'video_'+file.id" :src="attachmentPath+file.id"  />
                            </div>
                            <span v-else>无</span>
                        </el-form-item>
                        <el-form-item label="浏览数：">{{dataForm.view_count||0}}</el-form-item>
                        <el-form-item label="点赞数：">{{dataForm.up_count||0}}</el-form-item>
                        <el-form-item label="点赞数：">{{dataForm.collect_count||0}}</el-form-item>
                        <el-form-item label="创建人：">{{dataForm.customer.name||dataForm.customer.nickname||'-'}}</el-form-item>
                        <el-form-item label="创建时间：">{{handleDateView(dataForm.created_at)||'-'}}</el-form-item>
                    </el-card>
                </el-col>
                <el-col :span="10" class="relative">
                    <div></div>
                    <el-card class="flex flex-col wl-margin-bottom-0 h-full right-fixed" :body-style="{flex: 1, overflow: 'hidden'}">
                        <div slot="header" class="clearfix">
                            <span>评论信息</span>
                        </div>
                        <div class="h-full flex flex-col">
                            <div v-loading="consultsLoading" class="flex-main relative flow-y-auto">
                                <el-timeline v-if="consultsList&&consultsList.length>0">
                                    <template v-for="(item, index) in consultsList">
                                        <el-timeline-item size="large" color="#0bbd87" icon="el-icon-more" placement="top" :timestamp="handleSetTimestamp(item, index)">
                                            <el-card shadow="never">
                                                <h4 class="text-h4 text-normal wl-margin-0">
                                                    <el-tag :type="authCls[item.status]" size="mini">{{transDict('auth_status', item.status)}}</el-tag>
                                                    {{ !item.parent?item.content:item.reply_content}}
                                                </h4>
                                            </el-card>
                                        </el-timeline-item>
                                    </template>
                                </el-timeline>
                                <div v-else class="box-center">
                                    <div class="color-info text-h3">~还没有评论</div>
                                </div>
                            </div>
                            <el-pagination
                                @size-change="sizeChangeHandle"
                                @current-change="currentChangeHandle"
                                :current-page="queryParams.page"
                                :page-sizes="[10, 20, 50, 100]"
                                :page-size="queryParams.size"
                                :total="consultsCount"
                                layout="total, sizes, prev, pager, next, jumper">
                            </el-pagination>
                        </div>
                    </el-card>
                </el-col>
            </el-form>
        </el-row>
    </div>
</template>

<script>
import { getUUID, treeDataTranslate } from '@/utils'
import { base } from '@/mixins/base'
export default {
    mixins: [ base ],
    inject: [ 'tabsCloseCurrentHandle' ],
    components: { },
    data () {
        return {
            loading: true,
            authCls: ['info', 'success', 'danger'],
            previewPath: '',
            consultsLoading: true,
            consultsCount: 0,
            consultsList: [],
            queryParams: {
                page: 1,
                size: 10,
            },
            dataForm: {
                id: 0,
                title: '',
                description: '',
                type: '1',
                state: 0,
                images: [],
                videos: [],
                author: {},
                professor: {},
                customer: {}
            }
        }
    },
    computed: {
        userId: {
            get () { return this.$store.state.user.id }
        },
        imagePreviewList() {
            let items = []
            if (this.dataForm.images && this.dataForm.images.length > 0) {
                items = this.dataForm.images.map(v => { return this.attachmentPath + v.id })
            }
            return items
        }
    },
    created () {
        this.getDataDict(['article_type', 'auth_status'], () => {})
    },
    activated () {
        this.loading = true
        if (this.$route.query.id) {
            this.handleInit(this.$route.query.id)
        } else {
            this.loading = false
        }
    },
    mounted () {
    },
    methods: {
        // 获取详情
        handleInit (id) {
            this.dataForm.id = id || 0
            if (this.dataForm.id) {
                this.$http.request(['articles_info', this.dataForm.id], {}, false, true).then(({data}) => {
                    if (data) {
                        this.dataForm = data
                        this.handleFetchConsult(true)
                    }
                }).finally(() => {
                    this.$set(this, 'loading', false)
                })
            } else {
                this.$nextTick(() => {
                    this.$refs['dataForm'].resetFields()
                    this.loading = false
                })
            }
        },
        // 获取评论信息
        handleFetchConsult(isReload) {
            if (isReload) {
                this.queryParams.page = 1
            }
            this.consultsLoading = true
            let params = { _start: (this.queryParams.page-1)*this.queryParams.size, _limit: this.queryParams.size, article: this.dataForm.id, _sort: 'id:DESC' }
            this.$http.request('consults_list', params, false, true).then(({data}) => {
                if (data) {
                    this.consultsList = data
                }
            })
            this.handleFetchCount('consults_count', params, (count) => {
                this.consultsCount = count
                this.$nextTick(() => {
                    this.$set(this, 'consultsLoading', false)
                })
            })
        },
        handleSetTimestamp(item, idx) {
            let str = '#' + (this.consultsCount-((this.queryParams.page-1)*this.queryParams.size)-idx)+' · '
            if (!item.parent) {
                str += item.customer ? (item.customer.nickname+' · '):''
                str += this.handleDateView(item.created_at)
            } else {
                str += item.reply_user ? (item.reply_user.username+' · '):''
                str += this.handleDateView(item.reply_time)
            }
            return str
        },
        // 每页数
        sizeChangeHandle (val) {
            this.queryParams.size = val
            this.handleFetchConsult(true)
        },
        // 当前页
        currentChangeHandle (val) {
            this.queryParams.page = val
            this.handleFetchConsult()
        },
        // 媒体库选择
        handleMediaMultiCallback(files) {
            if (!this.dataForm[this.mediaKey]) {
                this.$set(this.dataForm, this.mediaKey, [])
            }
            if (files && files.length > 0) {
                this.dataForm[this.mediaKey].push(...files)
                console.log(this.mediaKey, this.dataForm[this.mediaKey])
            }
        },
        // 上传完成回调 - 图片
        handleUploadImageCallback(res, file, fileList) {
            if (!this.dataForm.images) {
                this.$set(this.dataForm, 'images', [])
            }
            if (res && res.length > 0) {
                this.dataForm.images.push(...res)
            }
        },
        // 上传完成回调 - 视频
        handleUploadVideoCallback(res, file, fileList) {
            if (!this.dataForm.videos) {
                this.$set(this.dataForm, 'videos', [])
            }
            if (res && res.length > 0) {
                this.dataForm.videos.push(...res)
            }
        },
        // 删除图片
        handleRemoveImage(file, fileList) {
            let idx = this.dataForm.images.findIndex(val => {return val.id == file.id })
            if (idx > -1) {
                this.dataForm.images.splice(idx, 1)
            }
        },
        // 删除视频
        handleRemoveVideo(file, fileList) {
            let idx = this.dataForm.videos.findIndex(val => {return val.id == file.id })
            if (idx > -1) {
                this.dataForm.videos.splice(idx, 1)
            }
        },
        // 图片预览
        handlePreview(file) {
            this.previewPath = file.url
            this.$refs.previewEl.$el.firstChild.click()
        },
        // 表单提交
        dataFormSubmit () {
            this.$refs['dataForm'].validate((valid) => {
                if (valid) {
                    let submitData = JSON.parse(JSON.stringify(this.dataForm))
                    if (!submitData.view_count) {
                        submitData.view_count = 0
                    }
                    if (!submitData.up_count) {
                        submitData.up_count = 0
                    }
                    if (!submitData.professor || !submitData.professor.id) {
                        submitData.professor = null
                    }
                    if (submitData.id) {
                        this.$http.request(['articles_update', submitData.id], submitData, false, true).then(({data}) => {
                            if (data && data.id) {
                                this.$message.success('保存成功')
                                this.handleInit(data.id)
                            } else {
                                this.$message.error(data.msg)
                            }
                        })
                    } else {
                        delete submitData['id']
                        submitData['author'] = this.userId
                        this.$http.request('articles_save', submitData, false, true).then(({data}) => {
                            if (data && data.id) {
                                this.$message.success('保存成功')
                                this.tabsCloseCurrentHandle()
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
<style lang="scss" scoped>
    .right-fixed {
        position: absolute;
        left: 10px;
        right: 10px;
        height: 100%;
    }
</style>