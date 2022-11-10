<template>
    <div class="mod-user">
        <el-form :inline="true" :model="queryParams" @keyup.enter.native="getDataList()">
            <el-form-item>
                <el-input v-model="queryParams.title" placeholder="标题" clearable></el-input>
            </el-form-item>
            <el-form-item>
                <el-select v-model="queryParams.publish" clearable placeholder="发布状态">
                    <el-option label="已发布" value="1"></el-option>
                    <el-option label="未发布" value="2"></el-option>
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
                <el-button v-if="isAuth('bulletin:edit')" type="primary" @click="$router.push({name: 'bulletin-add'})">新增</el-button>
            </el-form-item>
        </el-form>
        <el-table
            :data="dataList"
            border
            v-loading="dataListLoading"
            style="width: 100%;">
            <el-table-column label="序号" type="index" width="50" align="center"></el-table-column>
            <el-table-column prop="title" header-align="center" align="left" label="标题" :show-overflow-tooltip="true" />
            <el-table-column prop="status" header-align="center" align="center" width="120" label="状态">
                <template slot-scope="scope">
                    <el-tag v-if="!scope.row.published_at" size="mini" type="warning" effect="dark">待发布</el-tag>
                    <el-tag v-else size="mini" type="success" effect="dark">已发布</el-tag>
                </template>
            </el-table-column>
            <el-table-column header-align="center" align="center" width="200" label="创建时间">
                <template slot-scope="scope">
                    {{handleDateView(scope.row.created_at)}}
                </template>
            </el-table-column>
            <el-table-column fixed="right" header-align="center" align="center" width="160" label="操作">
                <template slot-scope="scope">
                    <el-button type="text" size="small" @click="handleShowDetail(scope.row)">详情</el-button>
                    <el-button v-if="isAuth('bulletin:publish')&&!scope.row.published_at" type="text" size="small" @click="handlePublished(scope.row.id)">发布</el-button>
                    <el-button v-if="isAuth('bulletin:edit')" type="text" size="small" @click="$router.push({name: 'bulletin-edit', query: {id: scope.row.id}})">修改</el-button>
                    <el-button v-if="isAuth('bulletin:edit')" type="text" size="small" class="color-danger" @click="deleteHandle(scope.row)">删除</el-button>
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

        <BulletinDetail v-if="showDetail" ref="bulletinDetail" />
    </div>
</template>

<script>
import BulletinDetail from './detail'
import { base } from '@/mixins/base'
export default {
    mixins: [ base ],
    data () {
        return {
            firstLoad: true,
            showDetail: false,
            queryParams: {
                page: 1,
                size: 10,
                title: '',
                publish: null,
                startTime: '',
                endTime: ''
            },
            totalPage: 0,
            dataList: [],
            dataListLoading: false,
            dataListSelections: [],
            addOrUpdateVisible: false
        }
    },
    components: {
        BulletinDetail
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
            let params = {_start: (this.queryParams.page-1)*this.queryParams.size, _limit: this.queryParams.size, _publicationState: 'preview', _sort: 'id:DESC' }
            if (this.queryParams.title) {
                params['title_contains'] = this.queryParams.title
            }
            if (this.queryParams.publish == 1) {
                params['_publicationState'] = 'live'
            } else if (this.queryParams.publish == 2) {
                params['published_at_null'] = true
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
            this.$http.request('bulletins_list', params, false, true).then(({data}) => {
                if (data) {
                    this.dataList = data
                } else {
                    this.dataList = []
                }
                this.dataListLoading = false
            })
            this.handleFetchCount('bulletins_count', params, (count) => {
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
        // 详情
        handleShowDetail(row) {
            this.showDetail = true
            this.$nextTick(() => {
                this.$refs.bulletinDetail.init(row.id)
            })
        },
        // 发布
        handlePublished(id) {
            this.$confirm(`确定要发布该公告吗?`, '提示', {
                confirmButtonText: '确定',
                cancelButtonText: '取消',
                type: 'warning'
            }).then(() => {
                this.$http.request(['bulletins_publish', id], {}, false, true).then(({data}) => {
                    if (data && data.id) {
                        this.$message.success('操作成功')
                        this.getDataList()
                    } else {
                        this.$message.error(data.msg)
                    }
                })
            }).catch(() => {})
        },
        // 首页展示
        handleSetHome(id, isHome) {
            this.$http.request(['bulletins_update', id], {is_home: isHome}, false, false).then(({data}) => {
                if (data && data.id) {
                    this.$message.success('设置成功')
                    this.getDataList()
                } else {
                    this.$message.error(data.msg)
                }
            })
        },
        // 删除
        deleteHandle (row) {
            this.$confirm(`确定要删除该公告吗?`, '提示', {
                confirmButtonText: '确定',
                cancelButtonText: '取消',
                type: 'warning'
            }).then(() => {
                this.$http.request(['bulletins_delete', row.id], {}, false, true).then(({data}) => {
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
