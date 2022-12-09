<template>
    <div class="mod-user">
        <el-form :inline="true" :model="queryParams" @keyup.enter.native="getDataList()">
            <el-form-item>
                <el-input v-model="queryParams.title" placeholder="内容" clearable></el-input>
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
            <el-table-column prop="id" width="50" align="center" label="ID"  />
            <el-table-column prop="content" header-align="center" align="left" label="内容" />
            <el-table-column prop="reply_content" header-align="center" align="left" label="回复内容" />
            <el-table-column header-align="center" align="center" width="120" label="回复人">
                <template slot-scope="scope">
                    {{scope.row.reply_user?scope.row.reply_user.username:'-'}}
                </template>
            </el-table-column>
            <el-table-column header-align="center" align="center" width="200" label="回复时间">
                <template slot-scope="scope">
                    {{handleDateView(scope.row.reply_time)}}
                </template>
            </el-table-column>
            <el-table-column prop="status" header-align="center" align="center" width="120" label="状态">
                <template slot-scope="scope">
                    <el-tag v-if="!scope.row.reply_content" size="mini" type="warning" effect="dark">未回复</el-tag>
                    <el-tag v-else size="mini" type="success" effect="dark">已回复</el-tag>
                </template>
            </el-table-column>
            <el-table-column header-align="center" align="center" width="200" label="创建时间">
                <template slot-scope="scope">
                    {{handleDateView(scope.row.created_at)}}
                </template>
            </el-table-column>
            <el-table-column fixed="right" header-align="center" align="center" width="160" label="操作">
                <template slot-scope="scope">
                    <el-button v-if="isAuth('message:reply')" type="text" size="small" @click="handleShowReply(scope.row)">回复</el-button>
                    <el-button v-if="isAuth('message:delete')" type="text" size="small" class="color-danger" @click="deleteHandle(scope.row)">删除</el-button>
                </template>
            </el-table-column>
        </el-table>
        <el-pagination
            @size-change="sizeChangeHandle"
            @current-change="currentChangeHandle"
            :current-page="queryParams.page"
            :page-sizes="[10, 20, 50, 100]"
            :page-size="queryParams.size"
            :total="totalPage"
            layout="total, sizes, prev, pager, next, jumper">
        </el-pagination>

        <!-- 回复 -->
        <el-dialog
            title="回复"
            :visible.sync="showReplyForm">
            <el-form ref="replyForm">
                <el-form-item>
                    <el-input v-model="replyContent" type="textarea" :rows="6" placeholder="请输入回复内容"></el-input>
                </el-form-item>
            </el-form>
            <span slot="footer" class="dialog-footer">
                <el-button :loading="replyLoading" @click="showReplyForm = false">取 消</el-button>
                <el-button type="primary" :loading="replyLoading" @click="handleDoReply">通过</el-button>
            </span>
        </el-dialog>
    </div>
</template>

<script>
import { base } from '@/mixins/base'
export default {
    mixins: [ base ],
    data () {
        return {
            queryParams: {
                page: 1,
                size: 10,
                title: '',
                startTime: '',
                endTime: ''
            },
            totalPage: 0,
            dataList: [],
            dataListLoading: false,
            cachedRow: {},
            showReplyForm: false,
            replyLoading: false,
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
        this.getDataList()
    },
    methods: {
        // 获取数据列表
        getDataList (isReload) {
            if (isReload) {
                this.queryParams.page = 1
            }
            let params = {_start: (this.queryParams.page-1)*this.queryParams.size, _limit: this.queryParams.size,  _sort: 'id:DESC' }
            if (this.queryParams.title) {
                params['content_contains'] = this.queryParams.title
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
            this.$http.request('messages_list', params, false, true).then(({data}) => {
                if (data) {
                    this.dataList = data
                } else {
                    this.dataList = []
                }
                this.dataListLoading = false
            })
            this.handleFetchCount('messages_count', params, (count) => {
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
        handleShowReply(row) {
            this.replyContent = ''
            this.cachedRow = row
            this.showReplyForm = true
        },
        handleDoReply() {
            if (!this.replyContent) {
                this.$message.error('请填写回复内容');
                return
            }
            let replyForm = {
                reply_content: this.replyContent,
                reply_user: this.userId,
                reply_time: this.handleFormatDate(new Date(), 'full')
            }
            this.$http.request(['messages_update', this.cachedRow.id], replyForm, false, true).then(({data}) => {
                if (data && data.id) {
                    this.$message.success('操作成功')
                    this.getDataList()
                    this.$set(this, 'showReplyForm', false)
                } else {
                    this.$message.error(data.msg)
                }
            })
        },
        // 删除
        deleteHandle (row) {
            this.$confirm(`确定要删除该留言吗?`, '提示', {
                confirmButtonText: '确定',
                cancelButtonText: '取消',
                type: 'warning'
            }).then(() => {
                this.$http.request(['messages_delete', row.id], {}, false, true).then(({data}) => {
                    if (data && data.id) {
                        this.$message.success('删除成功')
                        this.getDataList(true)
                    } else {
                        this.$message.error(data.msg)
                    }
                })
            }).catch(() => {})
        }
    }
}
</script>
