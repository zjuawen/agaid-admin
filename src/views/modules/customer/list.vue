<template>
    <div class="mod-user">
        <el-form :inline="true" :model="queryParams" @keyup.enter.native="getDataList()">
            <el-form-item>
                <el-input v-model="queryParams.nickname" placeholder="昵称" clearable></el-input>
            </el-form-item>
            <el-form-item>
                <el-input v-model="queryParams.name" placeholder="姓名" clearable></el-input>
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
                <el-button @click="getDataList()">查询</el-button>
            </el-form-item>
        </el-form>
        <el-table
            :data="dataList"
            border
            v-loading="dataListLoading"
            style="width: 100%;">
            <el-table-column prop="id" header-align="center" align="center" width="80" label="ID" />
            <el-table-column prop="openid" header-align="center" align="center" label="openid" />
            <el-table-column prop="nickname" header-align="center" align="center" label="昵称" />
            <el-table-column prop="profile_photo_url" header-align="center" align="center" label="头像">
                <template slot-scope="scope">
                    <el-image 
                        v-if="scope.row.profile_photo_url"
                        class="box-round"
                        style="width: 50px; height: 50px"
                        fit="cover"
                        :src="scope.row.profile_photo_url" 
                        :preview-src-list="[scope.row.profile_photo_url]" />
                    <span v-else>无</span>
                </template>
            </el-table-column>
            <el-table-column prop="name" header-align="center" align="center" label="姓名" />
            <el-table-column prop="phone" header-align="center" align="center" label="电话" />
            <el-table-column header-align="center" align="center" width="180" label="创建时间">
                <template slot-scope="scope">
                    {{handleDateView(scope.row.created_at)}}
                </template>
            </el-table-column>
            <!-- <el-table-column fixed="right" header-align="center" align="center" width="150" label="操作">
                <template slot-scope="scope">
                    <el-button v-if="!scope.row.blocked" class="color-danger" type="text" size="small" @click="deleteHandle(scope.row, 1)">禁用</el-button>
                    <el-button v-else type="text" class="color-success" size="small" @click="deleteHandle(scope.row, 0)">启用</el-button>
                </template>
            </el-table-column> -->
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
            queryParams: {
                page: 1,
                size: 10,
                nickname: '',
                name: ''
            },
            totalPage: 0,
            dataList: [],
            dataListLoading: false,
            dataListSelections: [],
            addOrUpdateVisible: false
        }
    },
    components: {},
    activated () {
        this.getDataList()
    },
    methods: {
        // 获取数据列表
        getDataList (isReload) {
             if (isReload) {
                this.queryParams.page = 1
            }
            let params = {_start: (this.queryParams.page-1)*this.queryParams.size, _limit: this.queryParams.size, _sort: 'id:DESC' }
            if (this.queryParams.nickname) {
                params['nickname_contains'] = this.queryParams.nickname
            }
            if (this.queryParams.name) {
                params['name_contains'] = this.queryParams.name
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
            this.$http.request('customers_list', params, false, true).then(({data}) => {
                if (data) {
                    this.dataList = data
                } else {
                    this.dataList = []
                }
                this.dataListLoading = false
            })
            this.handleFetchCount('customers_count', params, (count) => {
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
        }
    }
}
</script>
