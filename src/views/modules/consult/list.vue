<template>
    <div class="mod-user">
        <el-form :inline="true" :model="queryParams" @keyup.enter.native="getDataList()">
            <el-form-item>
                <el-input v-model="queryParams.content" placeholder="评论/咨询内容" clearable></el-input>
            </el-form-item>
            <el-form-item>
                <el-select v-model="queryParams.type" clearable placeholder="类型">
                    <el-option label="文章评论" value="1"></el-option>
                    <el-option label="咨询" value="2"></el-option>
                </el-select>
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
            </el-form-item>
        </el-form>
        <el-table
            :data="dataList"
            border
            v-loading="dataListLoading"
            style="width: 100%;">
            <el-table-column label="序号" type="index" width="50" align="center"></el-table-column>
            <el-table-column prop="content" header-align="center" align="left" label="内容" :show-overflow-tooltip="true" />
            <el-table-column prop="status" align="center" label="审核状态" width="120">
                <template slot-scope="scope">
                    <el-tag :type="authStatusCls[scope.row.status]" size="mini">{{transDict('auth_status', scope.row.status)}}</el-tag>
                </template>
            </el-table-column>
            <el-table-column prop="status" align="center" label="类型" width="120">
                <template slot-scope="scope">
                    <el-tag v-if="scope.row.article&&scope.row.article.id" type="info" size="mini">文章评论</el-tag>
                    <el-tag v-else type="info" size="mini">咨询</el-tag>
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

        <!-- showDetail -->
        <el-drawer :visible.sync="showDetail" title="详情" direction="rtl" size="800px" custom-class="user-drawer">
            <div class="flex flex-col h-full wl-padding-bottom-sm wl-padding-horizontal-sm" v-loading="replyLoading">
                <el-card class="box-border-none" shadow="never">
                    <div class="text-h3">
                        <i class="el-icon-question color-gray"></i>&nbsp;{{cachedRow.content||''}}
                    </div>
                </el-card>
                <el-card v-if="cachedRow.article&&cachedRow.article.id" class="box-border-none wl-margin-top-xs" shadow="never">
                    <div class="text-h3 flex flex-ai-center pointer" @click="showDetail=false;$router.push({name: 'article-detail', query: {id: cachedRow.article.id}})">
                        <i class="el-icon-document color-gray"></i>
                        <div class="flex-main">&nbsp;{{cachedRow.article.title||''}}&nbsp;</div>
                        <i class="el-icon-arrow-right color-gray"></i>
                    </div>
                </el-card>
                <div class="flex-main wl-padding-vertical-sm wl-padding-right-sm relative" style="overflow-y: auto;">
                    <el-timeline v-if="replyList&&replyList.length>0">
                        <el-timeline-item v-for="(item, index) in replyList" :key="index" size="normal" color="#0bbd87" placement="top" :timestamp="(item.reply_user?item.reply_user.username+' · ':'')+handleDateView(item.reply_time)">
                            <el-card shadow="never">
                                <h4 class="text-h4 text-normal">{{ item.reply_content}}</h4>
                            </el-card>
                            <!-- <div class="text-h4">{{ item.reply_content}}</div> -->
                        </el-timeline-item>
                    </el-timeline>
                    <div v-else class="box-center">
                        <div class="color-info text-h3">~还没有回复</div>
                    </div>
                </div>
                <div v-if="isAuth('consult:reply') && cachedRow.status==1">
                    <el-divider></el-divider>
                    <el-form ref="replyForm">
                        <el-form-item>
                            <el-input v-model="replyContent" type="textarea" :rows="6" placeholder="请输入回复内容"></el-input>
                        </el-form-item>
                        <el-form-item class="text-right">
                            <el-button :loading="replySubmitLoading" @click="showDetail = false">关 闭</el-button>
                            <el-button type="primary" :loading="replySubmitLoading" @click="handleDoReply">提交回复</el-button>
                        </el-form-item>
                    </el-form>
                </div>
            </div>
        </el-drawer>
        <el-pagination
            @size-change="sizeChangeHandle"
            @current-change="currentChangeHandle"
            :current-page="queryParams.page"
            :page-sizes="[10, 20, 50, 100]"
            :page-size="queryParams.size"
            :total="totalPage"
            layout="total, sizes, prev, pager, next, jumper">
        </el-pagination>
    </div>
</template>

<script>
import { base } from '@/mixins/base'
export default {
    mixins: [ base ],
    data () {
        return {
            firstLoad: true,
            showAuthForm: false,
            showDetail: false,
            statusDict: [],
            queryParams: {
                page: 1,
                size: 10,
                content: '',
                startTime: '',
                endTime: '',
                type: ''
            },
            totalPage: 0,
            dataList: [],
            dataListLoading: false,
            dataListSelections: [],
            cachedRow: {},
            authLoading: false,
            authContent: '',
            replyLoading: false,
            replySubmitLoading: false,
            replyList: [],
            replyContent: ''
        }
    },
    components: {
    },
    computed: {
        userId: {
            get () { return this.$store.state.user.id }
        }
    },
    created () {
        this.$nextTick(() => {
            this.firstLoad = false
        })
    },
    activated () {
        
        this.getDataDict(['auth_status'], () => {
            this.$set(this, 'statusDict', this.getDictByClassName('auth_status'))
        })
        this.getDataList()
    },
    methods: {
        // 获取数据列表
        getDataList (isReload) {
            if (isReload) {
                this.queryParams.page = 1
            }
            let params = {_start: (this.queryParams.page-1)*this.queryParams.size, _limit: this.queryParams.size, parent: 0, _sort: 'id:DESC' }
            if (this.queryParams.content) {
                params['content_contains'] = this.queryParams.content
            }
            if (this.queryParams.type) {
                if (this.queryParams.type == 1) {
                    params['article_null'] = false
                } else if (this.queryParams.type == 2) {
                    params['article_null'] = true
                }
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
            this.replyLoading = true
            this.showDetail = true
            this.$nextTick(() => {
                this.handleFetchReply(item.id)
            })
        },
        // 获取回复信息
        handleFetchReply(pid) {
            let params = {parent: pid, _sort: 'id:DESC' }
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
        // 回复
        handleDoReply() {
            if (this.replySubmitLoading) {
                return
            }
            if (!this.replyContent) {
                this.$message.error('请填写您的回复内容')
                return
            }
            let submitData = JSON.parse(JSON.stringify(this.cachedRow))
            delete submitData['id']
            submitData['parent'] = this.cachedRow.id
            submitData['status'] = 1
            submitData['reply_user'] = this.userId
            submitData['reply_content'] = this.replyContent
            submitData['reply_time'] = this.handleFormatDate(new Date(), 'full')
            this.replySubmitLoading = true
            this.$http.request('consults_save', submitData, false, true).then(({data}) => {
                if (data && data.id) {
                    this.$message.success('回复成功')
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
            let submitData = JSON.parse(JSON.stringify(this.cachedRow))
            submitData.status = isPass ? 1 : 2
            submitData.auth_content = this.authContent
            this.authLoading = true
            this.$http.request(['consults_update', submitData.id], submitData, false, true).then(({data}) => {
                if (data && data.id) {
                    this.$message.success('操作成功')
                    this.$set(this, 'showAuthForm', false)
                    this.getDataList()
                } else {
                    this.$message.error(data.msg)
                }
            }).finally(() => {
                this.$set(this, 'authLoading', false)
            })
        }
    }
}
</script>
