<template>
    <div class="mod-user">
        <el-form :inline="true" :model="queryParams" @keyup.enter.native="getDataList()">
            <el-form-item>
                <el-input v-model="queryParams.nickname" placeholder="昵称" clearable></el-input>
            </el-form-item>
            <el-form-item>
                <el-select v-model="queryParams.type" clearable placeholder="积分类型">
                    <el-option
                        v-for="item in typeDict"
                        :key="item.id"
                        :label="item.value"
                        :value="item.code">
                    </el-option>
                </el-select>
            </el-form-item>
            <el-form-item>
                <el-select v-model="queryParams.action" clearable placeholder="变更类型">
                    <el-option label="增加" :value="1"></el-option>
                    <el-option label="减少" :value="-1"></el-option>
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
                <el-button @click="getDataList()">查询</el-button>
            </el-form-item>
        </el-form>
        <el-table
            :data="dataList"
            border
            v-loading="dataListLoading"
            style="width: 100%;">
            <el-table-column prop="customer.nickname" header-align="center" align="center" width="120" label="昵称" />
            <el-table-column prop="customer.openid" header-align="center" align="center" width="260" label="openid" />
            <el-table-column prop="customer.name" header-align="center" align="center" width="120" label="姓名" />
            <!-- <el-table-column prop="customer.phone_number" header-align="center" align="center" width="120" label="电话" /> -->
            <el-table-column prop="points" header-align="center" align="center" width="120" label="积分">
                <template slot-scope="scope">
                    <span :class="scope.row.points<0?'color-danger':''">{{scope.row.points}}</span>
                </template>
            </el-table-column>
            <el-table-column prop="type" header-align="center" align="center" width="120" label="类型">
                <template slot-scope="scope">
                    {{transDict('integral_type', scope.row.type)}}
                </template>
            </el-table-column>
            <el-table-column prop="desc" header-align="center" align="center" label="描述" />
            <el-table-column header-align="center" align="center" width="180" label="记录时间">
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
                type: '',
                action: '',
                nickname: '',
            },
            typeDict: [],
            totalPage: 0,
            dataList: [],
            dataListLoading: false,
            dataListSelections: [],
            addOrUpdateVisible: false
        }
    },
    components: {},
    activated () {
        if (this.$route.params && this.$route.params.nickname) {
            this.$set(this.queryParams, 'nickname', this.$route.params.nickname)
        }
        this.getDataList()
    },
    created () {
        this.getDataDict(['integral_type'], () => {
            let items = this.getDictByClassName('integral_type')
            items = items.filter(v => { return v.code < 20});
            this.$set(this, 'typeDict', items)
        })
    },
    methods: {
        // 获取数据列表
        getDataList (isReload) {
             if (isReload) {
                this.queryParams.page = 1
            }
            let params = {_start: (this.queryParams.page-1)*this.queryParams.size, _limit: this.queryParams.size, _sort: 'id:DESC' }
            if (this.queryParams.nickname) {
                params['customer.nickname_contains'] = this.queryParams.nickname
            }
            if (this.queryParams.type) {
                params['type'] = this.queryParams.type
            }
            if (this.queryParams.action) {
                if (this.queryParams.action > 0) {
                    params['points_gt'] = 0
                } else if (this.queryParams.action < 0) {
                    params['points_lt'] = 0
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
            this.$http.request('integrals_list', params, false, true).then(({data}) => {
                if (data) {
                    this.dataList = data
                } else {
                    this.dataList = []
                }
                this.dataListLoading = false
            })
            this.handleFetchCount('integrals_count', params, (count) => {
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
