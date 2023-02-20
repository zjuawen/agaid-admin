<template>
    <div class="mod-user">
         <el-tabs v-model="activeName" type="card" @tab-click="getDataList(true)">
            <el-tab-pane v-if="isAuth('consult:consult')" label="文章评论" name="consult"></el-tab-pane>
            <el-tab-pane v-if="isAuth('consult:article')" label="专家咨询" name="article"></el-tab-pane>
        </el-tabs>
        <el-form :inline="true" :model="queryParams" @keyup.enter.native="getDataList()">
            <el-form-item>
                <el-input v-model="queryParams.content" placeholder="内容" clearable></el-input>
            </el-form-item>
            <el-form-item>
                <selectStatus v-model="queryParams.status" keyName="auth_status" placeholder="审核状态" />
            </el-form-item>
            <el-form-item label="创建时间" class="wl-margin-bottom-xs">
                <el-date-picker
                    v-model="queryParams.startTime"
                    type="datetime"
                    align="center"
                    value-format="yyyy-MM-dd HH:mm:ss"
                    placeholder="开始时间">
                </el-date-picker>
            </el-form-item>
            <el-form-item label="-" class="wl-margin-bottom-xs">
                <el-date-picker
                    v-model="queryParams.endTime"
                    type="datetime"
                    align="center"
                    value-format="yyyy-MM-dd HH:mm:ss"
                    placeholder="结束时间">
                </el-date-picker>
            </el-form-item>
            <el-form-item>
                <el-button @click="getDataList(true)">查询</el-button>
                <el-button v-if="activeName=='consult'&&isAuth('consult:auth')" type="primary" @click="handleShowAuth('batch')">批量审核</el-button>
            </el-form-item>
        </el-form>
        <el-table
            :data="dataList"
            border
            v-loading="dataListLoading"
            @selection-change="selectionChangeHandle"
            style="width: 100%;">
            <el-table-column
                v-if="activeName=='consult'"
                type="selection"
                header-align="center"
                align="center"
                :selectable="handleCanSelect"
                width="50">
            </el-table-column>
            <el-table-column prop="id" label="ID" width="100" align="center" />
            <el-table-column prop="content" align="left" label="内容" :show-overflow-tooltip="true">
                <template slot-scope="scope">
                    {{activeName=='consult'?scope.row.content:scope.row.description}}
                </template>
            </el-table-column>
            <el-table-column prop="status" align="center" label="审核状态" width="120">
                <template slot-scope="scope">
                    <template v-if="activeName=='consult'">
                        <el-tag :type="authStatusCls[scope.row.status]" size="mini">{{transDict('auth_status', scope.row.status)}}</el-tag>
                    </template>
                    <template v-else>
                        <el-tag :type="authStatusCls[scope.row.state]" size="mini">{{transDict('auth_status', scope.row.state)}}</el-tag>
                    </template>
                </template>
            </el-table-column>
            <el-table-column prop="status" align="center" label="类型" width="120">
                <template slot-scope="scope">
                    <el-tag v-if="scope.row.article&&scope.row.article.id" type="primary" size="mini">文章评论</el-tag>
                    <el-tag v-else type="success" size="mini">咨询</el-tag>
                </template>
            </el-table-column>
            <el-table-column header-align="center" align="center" width="200" label="创建时间">
                <template slot-scope="scope">
                    {{handleDateView(scope.row.created_at)}}
                </template>
            </el-table-column>
            <el-table-column fixed="right" header-align="center" align="center" width="160" label="操作">
                <template slot-scope="scope">
                    <el-button v-if="isAuth('consult:auth') && scope.row.status==0" type="text" size="small" @click="handleShowAuth(scope.row)">审核</el-button>
                    <el-button type="text" size="small" @click="handleShowDetail(scope.row)">详情</el-button>
                    <!-- <el-button v-if="isAuth('consult:reply') && scope.row.status==1 && !scope.row.reply_user" type="text" size="small" @click="handleShowReply(scope.row)">回复</el-button> -->
                    <!-- <el-button type="text" size="small" class="color-danger" @click="deleteHandle(scope.row)">删除</el-button> -->
                </template>
            </el-table-column>
        </el-table>
        <el-pagination
            class="flex-main"
            @size-change="sizeChangeHandle"
            @current-change="currentChangeHandle"
            :current-page="queryParams.page"
            :page-sizes="[10, 20, 50, 100]"
            :page-size="queryParams.size"
            :total="totalPage"
            layout="total, sizes, prev, pager, next, jumper">
        </el-pagination>
        
        <!-- 审核 -->
        <el-dialog
            title="审核"
            :visible.sync="showAuthForm">
            <el-form ref="authForm">
                <el-form-item label="审批意见">
                    <el-input v-model="authContent" type="textarea" :rows="6" placeholder="请输入审批意见"></el-input>
                </el-form-item>
            </el-form>
            <span slot="footer" class="dialog-footer">
                <el-button :loading="authLoading" @click="showAuthForm = false">取 消</el-button>
                <el-button type="danger" :loading="authLoading" @click="handleDoAuth(false)">不通过</el-button>
                <el-button type="primary" :loading="authLoading" @click="handleDoAuth(true)">通过</el-button>
            </span>
        </el-dialog>
        <!-- showDetail Consult -->
        <el-drawer :visible.sync="showConsultDetail" title="详情" direction="rtl" size="1000px" custom-class="user-drawer">
            <div class="flex h-full">
                <div class="flex-main wl-padding-horizontal-sm">
                    <div class="text-bold text-center text-h3">
                        {{cachedArticle.description}}
                    </div>
                    <div class="wl-margin-top-xs text-h4 color-gray text-center">
                        {{cachedArticle.customer&&cachedArticle.customer.nickname||'-'}} · {{handleDateView(cachedArticle.created_at)||'-'}}
                    </div>
                    <div class="wl-margin-top-sm text-center">
                        {{transDict('article_type', cachedArticle.type)}}
                        <el-tooltip 
                            v-if="cachedArticle.type==2&&cachedArticle.professor&&cachedArticle.professor.id" 
                            effect="dark"
                            placement="right-start">
                            <div slot="content">
                                <div>服务区域：{{cachedArticle.professor.area}}</div>
                                <div>专家介绍：{{cachedArticle.professor.description}}</div>
                            </div>
                            <el-tag size="mini" type="primary" effect="dark" class="wl-margin-left-xs">{{cachedArticle.professor.name}}</el-tag>
                        </el-tooltip>
                        <el-tag v-if="cachedArticle.is_delete" size="mini" type="danger" effect="dark">已删除</el-tag>
                        <template v-else>
                            <el-tooltip v-if="cachedArticle.state==2" class="item" effect="dark" :content="cachedArticle.auth_content" placement="top-start">
                                <el-tag size="mini" :type="authStatusCls[cachedArticle.state]" effect="dark">{{transDict('auth_status', cachedArticle.state)}}</el-tag>
                            </el-tooltip>
                            <el-tag v-else size="mini" :type="authStatusCls[cachedArticle.state]" effect="dark">{{transDict('auth_status', cachedArticle.state)}}</el-tag>
                        </template>
                    </div>
                    <div v-if="cachedArticle.images&&cachedArticle.images.length>0" class="flex flex-ai-end wl-margin-top-xs">
                         <el-image v-for="file in cachedArticle.images" class="wl-margin-right-xs box-radius" style="width: 80px; height: 80px" fit="cover" :src="attachmentPath+file.id" :preview-src-list="imagePreviewList"></el-image>
                    </div>
                    <div v-if="cachedArticle.videos&&cachedArticle.videos.length>0" class="flex flex-ai-end wl-margin-top-xs">
                        <video v-for="file in cachedArticle.videos" class="wl-margin-right-xs video-file-box" style="width: 80px; height: 80px" :ref="'video_'+file.id" :src="attachmentPath+file.id" />
                    </div>
                    <div class="flex flex-ai-center wl-margin-top-sm">
                        <div class="flex-main text-center">
                            <span class="text-h3">{{cachedArticle.view_count||0}}</span>
                            <div class="wl-margin-top-xs">浏览</div>
                        </div>
                        <div class="flex-main text-center">
                            <span class="text-h3">{{cachedArticle.up_count||0}}</span>
                            <div class="wl-margin-top-xs">点赞</div>
                        </div>
                        <div class="flex-main text-center">
                            <span class="text-h3">{{cachedArticle.collect_count||0}}</span>
                            <div class="wl-margin-top-xs">收藏</div>
                        </div>
                    </div>
                </div>
                <div style="width: 560px;" class="flex flex-col h-full wl-padding-bottom-sm wl-padding-horizontal-sm" v-loading="replyLoading">
                    <!-- <el-card v-if="cachedRow.article&&cachedRow.article.id" class="box-border-none wl-margin-top-xs" shadow="never">
                        <div class="text-h3 flex flex-ai-center pointer" @click="showDetail=false;$router.push({name: 'article-detail', query: {id: cachedRow.article.id}})">
                            <i class="el-icon-document color-gray"></i>
                            <div class="flex-main text-ellipsis">&nbsp;{{cachedRow.article.description||''}}&nbsp;</div>
                            <i class="el-icon-arrow-right color-gray"></i>
                        </div>
                    </el-card> -->
                    <div class="flex-main wl-padding-vertical-sm wl-padding-right-sm relative" style="overflow-y: auto;">
                        <el-timeline v-if="replyList&&replyList.length>0">
                            <el-timeline-item v-for="(item, index) in replyList" :key="index" size="normal" color="#0bbd87" placement="top" :timestamp="(item.customer?item.customer.nickname+' · ':'')+handleDateView(item.created_at)">
                                <el-card shadow="never">
                                    <h4 class="text-h4 text-normal"><el-tag :type="authStatusCls[item.status]" size="mini">{{transDict('auth_status', item.status)}}</el-tag> {{ item.content}}</h4>
                                </el-card>
                                <!-- <div class="text-h4">{{ item.reply_content}}</div> -->
                            </el-timeline-item>
                        </el-timeline>
                        <div v-else class="box-center">
                            <div class="color-info text-h3">~还没有评论</div>
                        </div>
                    </div>
                </div>
            </div>
        </el-drawer>
        <!-- showDetail -->
        <el-drawer :visible.sync="showArticleDetail" title="详情" direction="rtl" size="800px" custom-class="user-drawer">
            <div class="flex flex-col h-full wl-padding-bottom-sm wl-padding-horizontal-sm" v-loading="replyLoading">
                <el-card class="box-border-none wl-margin-top-xs" shadow="never">
                    <div class="text-h3 flex flex-ai-center">
                        <i class="el-icon-question color-gray"></i>
                        <div class="flex-main">&nbsp;{{cachedRow.description||''}}&nbsp;</div>
                    </div>
                    <div v-if="cachedRow.images&&cachedRow.images.length>0" class="flex flex-ai-end wl-margin-top-sm">
                         <el-image v-for="file in cachedRow.images" class="wl-margin-right-xs box-radius" style="width: 60px; height: 60px" fit="cover" :src="attachmentPath+file.id" :preview-src-list="imagePreview"></el-image>
                    </div>
                </el-card>
                <div class="flex-main wl-padding-vertical-sm wl-padding-right-sm relative" style="overflow-y: auto;">
                    <el-card v-if="cachedRow.reply_content" class="box-border-none wl-margin-top-xs" shadow="never">
                        <div class="text-h3 flex flex-ai-start">
                            <i class="el-icon-s-claim color-gray"></i>
                            <div class="flex-main" style="line-height: 1.4;">
                                &nbsp;{{cachedRow.reply_content||''}}&nbsp;
                                <i v-if="canReply" class="color-success el-icon-edit pointer" @click="handleEditReply"></i>
                            </div>
                        </div>
                        <div v-if="cachedRow.reply_images&&cachedRow.reply_images.length>0" class="flex flex-ai-end wl-margin-top-sm">
                             <el-image v-for="file in cachedRow.reply_images" class="wl-margin-right-xs box-radius" style="width: 60px; height: 60px" fit="cover" :src="attachmentPath+file.id" :preview-src-list="imagePreviewRow"></el-image>
                        </div>
                    </el-card>
                    <div v-else class="box-center">
                        <div class="color-info text-h3">~还没有回复</div>
                    </div>
                </div>
                <div v-if="canReply && (!cachedRow.reply_content || replyTypeEdit)">
                    <el-divider></el-divider>
                    <el-form ref="replyForm">
                        <el-form-item>
                            <el-input v-model="replyContent" type="textarea" :rows="6" placeholder="请输入回复内容"></el-input>
                        </el-form-item>
                        <el-form-item>
                            <div class="flex flex-ai-end">
                                <el-upload
                                    class="inline relative flow-hide"
                                    name="files"
                                    accept="image/*"
                                    list-type="picture-card"
                                    :multiple="true"
                                    :action="uploadAction"
                                    :headers="uploadHeader"
                                    :data="uploadData"
                                    :on-success="handleUploadImageCallback"
                                    :file-list="replyImages">
                                    <i slot="default" class="el-icon-plus"></i>
                                    <div slot="file" slot-scope="{file}" class="w-full h-full video-file-box">
                                        <el-image 
                                            :ref="'file'+file.id"
                                            class="el-upload-list__item-thumbnail"
                                            fit="cover"
                                            :src="attachmentPath + file.id" />
                                        <span class="el-upload-list__item-actions">
                                            <span class="el-upload-list__item-preview" @click="handlePreview(file)">
                                                <i class="el-icon-zoom-in"></i>
                                            </span>
                                            <span class="el-upload-list__item-delete" @click="handleRemoveImage(file)">
                                                <i class="el-icon-delete"></i>
                                            </span>
                                        </span>
                                    </div>
                                </el-upload>
                            </div>
                        </el-form-item>
                        <el-form-item class="text-right">
                            <el-button :loading="replySubmitLoading" @click="showArticleDetail = false">关 闭</el-button>
                            <el-button type="primary" :loading="replySubmitLoading" @click="handleDoReply">提交回复</el-button>
                        </el-form-item>
                    </el-form>
                </div>
            </div>
        </el-drawer>
    </div>
</template>

<script>
import { base } from '@/mixins/base'
export default {
    mixins: [ base ],
    data () {
        return {
            activeName: '',
            firstLoad: true,
            showAuthForm: false,
            showConsultDetail: false,
            showArticleDetail: false,
            statusDict: [],
            queryParams: {
                page: 1,
                size: 10,
                status: '',
                content: '',
                startTime: '',
                endTime: ''
            },
            totalPage: 0,
            dataList: [],
            dataListLoading: false,
            dataListSelections: [],
            cachedRow: {},
            cachedArticle: {},
            authLoading: false,
            authContent: '',
            replyType: null,
            replyTypeEdit: false,
            replyLoading: false,
            replySubmitLoading: false,
            replyList: [],
            replyContent: '',
            replyImages: []
        }
    },
    components: {
    },
    computed: {
        userInfo: {
            get () { return this.$store.state.user.info }
        },
        canReply() {
            return this.isAuth('consult:reply') && this.cachedRow && this.cachedRow.professor && this.cachedRow.professor.id == this.userInfo.professor && this.cachedRow.state==1
        },
        imagePreviewList() {
            let items = []
            if (this.cachedArticle && this.cachedArticle.images && this.cachedArticle.images.length > 0) {
                items = this.cachedArticle.images.map(v => { return this.attachmentPath+v.id })
            }
            return items
        },
        imagePreview() {
            let items = []
            if (this.cachedRow && this.cachedRow.images && this.cachedRow.images.length > 0) {
                items = this.cachedRow.images.map(v => { return this.attachmentPath+v.id })
            }
            return items
        },
        imagePreviewRow() {
            let items = []
            if (this.cachedRow && this.cachedRow.reply_images && this.cachedRow.reply_images.length > 0) {
                items = this.cachedRow.reply_images.map(v => { return this.attachmentPath+v.id })
            }
            return items
        }
    },
    created () {
        this.getDataDict(['article_type', 'auth_status'], () => {})
        this.$nextTick(() => {
            this.firstLoad = false
        })
    },
    activated () {
        if (this.firstLoad) {
            if (this.isAuth('consult:consult')) {
                this.activeName = 'consult'
            } else if (this.isAuth('consult:article')) {
                this.activeName = 'article'
            }
        }
        if (this.$route.params.status!=null) {
            this.queryParams.status = this.$route.params.status
        }
        this.getDataDict(['auth_status'], () => {
            this.$set(this, 'statusDict', this.getDictByClassName('auth_status'))
        })
        this.getDataList()
    },
    methods: {
        // 获取数据列表
        getDataList (isReload) {
            if (this.activeName == 'consult') {
                this.handleFetchConsult(isReload)
            } else if (this.activeName == 'article') {
                this.handleFetchArticle(isReload)
            }
        },
        // 评论列表
        handleFetchConsult(isReload) {
            if (isReload) {
                this.queryParams.page = 1
            }
            let params = {_start: (this.queryParams.page-1)*this.queryParams.size, _limit: this.queryParams.size, article_null: false,  _sort: 'id:DESC' }
            if (this.queryParams.content) {
                params['content_contains'] = this.queryParams.content
            }
            if (this.queryParams.status!='') {
                params['status'] = this.queryParams.status
            }
            if (this.queryParams.startTime && this.queryParams.endTime && this.queryParams.startTime >= this.queryParams.endTime) {
                this.$message.error('开始时间应小于结束时间')
                return
            }
            if (this.queryParams.startTime) {
                params['created_at_gte'] = this.queryParams.startTime
            }
            if (this.queryParams.endTime) {
                params['created_at_lte'] = this.queryParams.endTime
            }
            this.$http.request('consults_list', params, false, true).then(({data}) => {
                if (data) {
                    this.dataList = data
                } else {
                    this.dataList = []
                }
                this.dataListLoading = false
            })
            this.handleFetchCount('consults_count', params, (count) => {
                this.totalPage = count
            })
        },
        // 咨询列表
        handleFetchArticle(isReload) {
            if (isReload) {
                this.queryParams.page = 1
            }
            let params = {_start: (this.queryParams.page-1)*this.queryParams.size, _limit: this.queryParams.size, professor_null: false,  _sort: 'id:DESC' }
            if (this.queryParams.content) {
                params['description_contains'] = this.queryParams.content
            }
            if (this.queryParams.status!='') {
                params['state'] = this.queryParams.status
            }
            if (this.queryParams.startTime && this.queryParams.endTime && this.queryParams.startTime >= this.queryParams.endTime) {
                this.$message.error('开始时间应小于结束时间')
                return
            }
            if (this.queryParams.startTime) {
                params['created_at_gte'] = this.queryParams.startTime
            }
            if (this.queryParams.endTime) {
                params['created_at_lte'] = this.queryParams.endTime
            }
            this.$http.request('articles_list', params, false, true).then(({data}) => {
                if (data) {
                    this.dataList = data
                } else {
                    this.dataList = []
                }
                this.dataListLoading = false
            })
            this.handleFetchCount('articles_list', params, (count) => {
                this.totalPage = count
            })
        },
        handleCanSelect(row, index) {
            return (row.status == 0)
        },
        // 每页数
        sizeChangeHandle (val) {
            this.queryParams.size = val
            this.getDataList(true)
        },
        // 当前页
        currentChangeHandle (val) {
            this.queryParams.page = val
            this.getDataList()
        },
        // 多选
        selectionChangeHandle (val) {
            this.dataListSelections = val
        },
        // 详情显示
        handleShowDetail(item) {
            this.cachedRow = item
            this.replyType = this.activeName=='consult'
            this.replyLoading = true
            if (this.replyType) {
                this.showConsultDetail = true
            } else {
                this.showArticleDetail = true
                this.replyTypeEdit = false
            }
            this.$nextTick(() => {
                let params = {}
                if (this.replyType) {
                    params['article'] = item.article.id
                    this.handleFetchReply(params)
                    this.handleFetchArticleInfo(item.article.id)
                } else {
                    this.$set(this, 'replyLoading', false)
                    // params['parent'] = item.parent?item.parent:item.id
                }
            })
        },
        // 获取回复信息
        handleFetchReply(_params) {
            let params = Object.assign({_sort: 'id:DESC' }, _params)
            this.$http.request('consults_list', params, false, true).then(({data}) => {
                if (data) {
                    this.replyList = data
                } else {
                    this.replyList = []
                }
                this.dataListLoading = false
            }).finally(() => {
                this.$set(this, 'replyLoading', false)
            })
        },
        handleFetchArticleInfo(id) {
            this.$http.request(['articles_info', id], {}, false, true).then(({data}) => {
                if (data) {
                    this.cachedArticle = data
                } else {
                    this.cachedArticle = {}
                }
            })
        },
        handleEditReply() {
            this.replyContent = this.cachedRow.reply_content;
            this.replyImages = this.cachedRow.reply_images || [];
            this.replyTypeEdit = true
        },
        // 上传完成回调 - 图片
        handleUploadImageCallback(res, file, fileList) {
            if (!this.replyImages) {
                this.$set(this, 'replyImages', [])
            }
            if (res && res.length > 0) {
                this.replyImages.push(...res)
            }
        },
        // 删除图片
        handleRemoveImage(file, fileList) {
            let idx = this.replyImages.findIndex(val => {return val.id == file.id })
            if (idx > -1) {
                this.replyImages.splice(idx, 1)
            }
        },
        // 图片预览
        handlePreview(file) {
            console.log(this.$refs['file'+file.id])
            this.$refs['file'+file.id].showViewer = true
        },
        // 回复
        handleDoReply() {
            if (this.replySubmitLoading) {
                return
            }
            if (!this.replyContent) {
                this.$message.error('请填写您的回复内容')
                return
            }
            let sdata = { reply_content: this.replyContent}
            if (this.replyImages && this.replyImages.length > 0) {
                sdata['reply_images'] = []
                this.replyImages.forEach(file => {
                    sdata.reply_images.push(file)
                })
            }
            this.replySubmitLoading = true
            this.$http.request(['articles_update', this.cachedRow.id], sdata, false, true).then(({data}) => {
                if (data && data.id) {
                    this.$message.success('回复成功')
                    this.$set(this.cachedRow, 'reply_content', this.replyContent)
                    this.$set(this, 'replyContent', '')
                    this.handleShowDetail(this.cachedRow)
                } else {
                    this.$message.error(data.msg)
                }
            }).finally(() => {
                this.$set(this, 'replySubmitLoading', false)
            })
        },
        // 审核-显示
        handleShowAuth(item) {
            if (item == 'batch' && (!this.dataListSelections || this.dataListSelections.length == 0)) {
                this.$message.error('请选择要审核的记录')
                return
            }
            this.cachedRow = item
            this.authContent = ''
            this.showAuthForm = true
        },
        // 审核
        handleDoAuth(isPass) {
            if (this.authLoading) {
                return
            }
            if (!isPass && !this.authContent) {
                this.$message.error('不通过需要输入审批意见，请输入您的审批意见')
                return
            }
            if (this.cachedRow == 'batch') {
                this.dataListSelections.forEach((v, k) => {
                    this.handleSubmitAuth(v.id, isPass, () => {
                        if (k == (this.dataListSelections.length - 1)) {
                            this.$message.success('操作成功')
                            this.$set(this, 'showAuthForm', false)
                            this.$set(this, 'authLoading', false)
                            this.getDataList()
                        }
                    })
                })
            } else {
                this.handleSubmitAuth(this.cachedRow.id, isPass, false)
            }
        },
        handleSubmitAuth(id, isPass, callback) {
            let submitData = {
                status: isPass ? 1 : 2,
                auth_content: this.authContent
            }
            this.authLoading = true
            this.$http.request(['consults_update', id], submitData, false, true).then(({data}) => {
                if (data && data.id) {
                    if (!callback) {
                        this.$message.success('操作成功')
                        this.$set(this, 'showAuthForm', false)
                        this.getDataList()
                    }
                } else {
                    this.$message.error(data.msg)
                }
            }).finally(() => {
                if (!callback) {
                    this.$set(this, 'authLoading', false)
                }
                callback && callback()
            })
        }
    }
}
</script>
