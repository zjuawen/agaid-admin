<template>
    <div class="mod-user">
        <el-form :inline="true" :model="queryParams" @keyup.enter.native="getDataList()">
            <el-form-item>
                <el-input v-model="queryParams.desc" placeholder="描述" clearable></el-input>
            </el-form-item>
            <el-form-item>
                <selectStatus v-model="queryParams.type" keyName="carousel_type" placeholder="类型" />
            </el-form-item>
            <el-form-item>
                <el-button @click="getDataList(true)">查询</el-button>
                <el-button v-if="isAuth('carousel:edit')" type="primary" @click="$router.push({name: 'carousel-add'})">新增</el-button>
            </el-form-item>
        </el-form>
        <el-table
            :data="dataList"
            border
            v-loading="dataListLoading"
            style="width: 100%;">
            <el-table-column prop="id" label="ID" width="50" align="center" />
            <el-table-column header-align="center" align="left" label="轮播图" :show-overflow-tooltip="true">
                <template slot-scope="scope">
                    <el-image v-for="item in scope.row.medias" fit="cover" class="wl-margin-right-xs" style="width: 40px; height: 40px" :src="attachmentPath+item.media.id" :preview-src-list="[attachmentPath+item.media.id]" />
                </template>
            </el-table-column>
            <el-table-column prop="desc" header-align="center" align="center" label="描述" :show-overflow-tooltip="true" />
            <el-table-column prop="status" header-align="center" align="center" label="类型">
                <template slot-scope="scope">
                    <el-tag size="mini" class="wl-margin-right-xs">{{transDict('carousel_type', scope.row.type)}}</el-tag>
                </template>
            </el-table-column>
            <el-table-column header-align="center" align="center" width="180" label="创建时间">
                <template slot-scope="scope">
                    {{handleDateView(scope.row.created_at)}}
                </template>
            </el-table-column>
            <el-table-column fixed="right" header-align="center" align="center" width="150" label="操作">
                <template slot-scope="scope">
                    <el-button v-if="isAuth('carousel:edit')" type="text" size="small" @click="$router.push({name: 'carousel-edit', query: {id: scope.row.id}})">修改</el-button>
                    <el-button v-if="isAuth('carousel:edit')" type="text" size="small" class="color-danger" @click="deleteHandle(scope.row)">删除</el-button>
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
    </div>
</template>

<script>
import { base } from '@/mixins/base'
export default {
    mixins: [ base ],
    data () {
        return {
            typeDict: [],
            queryParams: {
                page: 1,
                size: 10,
                title: '',
                type: ''
            },
            totalPage: 0,
            dataList: [],
            dataListLoading: false,
            dataListSelections: [],
            addOrUpdateVisible: false
        }
    },
    components: {
    },
    activated () {
        this.getDataDict(['carousel_type'], () => {
            this.$set(this, 'typeDict', this.getDictByClassName('carousel_type'))
        })
        this.getDataList()
    },
    methods: {
        // 获取数据列表
        getDataList (isReload) {
            if (isReload) {
                this.queryParams.page = 1
            }
            let params = {_start: (this.queryParams.page-1)*this.queryParams.size, _limit: this.queryParams.size, _sort: 'id:DESC' }
            if (this.queryParams.desc) {
                params['desc_contains'] = this.queryParams.desc
            }
            if (this.queryParams.type) {
                params['type'] = this.queryParams.type
            }
            this.$http.request('carousels_list', params, false, true).then(({data}) => {
                if (data) {
                    this.dataList = data
                } else {
                    this.dataList = []
                }
                this.dataListLoading = false
            })
            this.handleFetchCount('carousels_count', params, (count) => {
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
        // 删除
        deleteHandle (row) {
            this.$confirm(`确定要删除该轮播吗?`, '提示', {
                confirmButtonText: '确定',
                cancelButtonText: '取消',
                type: 'warning'
            }).then(() => {
                this.$http.request(['carousels_delete', row.id], {}, false, true).then(({data}) => {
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
