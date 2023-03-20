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
                <el-button v-if="isAuth('user:integral')" type="primary" @click="$router.push({name: 'integral-list'})">积分记录</el-button>
                
            </el-form-item>
        </el-form>
        <el-table
            :data="dataList"
            border
            v-loading="dataListLoading"
            style="width: 100%;">
            <el-table-column prop="customer.id" header-align="center" align="center" width="80" label="ID" />
            <el-table-column prop="customer.openid" header-align="center" align="center" label="openid" />
            <el-table-column prop="customer.nickname" header-align="center" align="center" label="昵称" />
            <el-table-column prop="customer.avatar" header-align="center" align="center" label="头像">
                <template slot-scope="scope">
                    <el-image 
                        v-if="scope.row.customer.avatar"
                        class="box-round"
                        style="width: 50px; height: 50px"
                        fit="cover"
                        :src="handleSetAttachmentPath(scope.row.customer.avatar)" 
                        :preview-src-list="[handleSetAttachmentPath(scope.row.customer.avatar)]" />
                    <span v-else>无</span>
                </template>
            </el-table-column>
            <el-table-column prop="customer.name" header-align="center" align="center" width="120" label="姓名" />
            <!-- <el-table-column prop="customer.phone_number" header-align="center" align="center" label="电话" /> -->
            <el-table-column prop="points" header-align="center" align="center" label="积分" />
            <el-table-column header-align="center" align="center" width="180" label="创建时间">
                <template slot-scope="scope">
                    {{handleDateView(scope.row.customer.created_at)}}
                </template>
            </el-table-column>
            <el-table-column fixed="right" header-align="center" align="center" width="150" label="操作">
                <template slot-scope="scope">
                    <el-button type="text" size="small" @click="handleShow(scope.row.id)">积分变更</el-button>
                    <el-button type="text" size="small" @click="handleShowRecord(scope.row.customer.nickname)">积分记录</el-button>
                   <!--  <el-button v-if="!scope.row.blocked" class="color-danger" type="text" size="small" @click="deleteHandle(scope.row, 1)">禁用</el-button>
                    <el-button v-else type="text" class="color-success" size="small" @click="deleteHandle(scope.row, 0)">启用</el-button> -->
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



        <el-dialog
            title="积分变更"
            width="40%"
            :close-on-click-modal="false"
            :visible.sync="showEdit">
            <el-form :model="dataForm" :rules="dataRule" ref="dataForm" label-width="100px">
                <el-form-item label="积分类型：" prop="type">
                    <el-select v-model="dataForm.type" clearable placeholder="积分类型">
                        <el-option
                            v-for="item in typeDict"
                            v-if="item.code!=8"
                            :key="item.id"
                            :label="item.value"
                            :value="item.code">
                        </el-option>
                    </el-select>
                </el-form-item>
                <el-form-item label="变更类型：" prop="action">
                    <el-radio v-model="dataForm.action" :label="1">增加</el-radio>
                    <el-radio v-model="dataForm.action" :label="-1">减少</el-radio>
                </el-form-item>
                <el-form-item label="描述：" prop="desc">
                    <el-input v-model="dataForm.desc" placeholder="描述"></el-input>
                </el-form-item>
            </el-form>
            <span slot="footer" class="dialog-footer">
              <el-button @click="showEdit = false">取消</el-button>
              <el-button type="primary" @click="dataFormSubmit()">确定</el-button>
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
            showEdit: false,
            queryParams: {
                page: 1,
                size: 10,
                nickname: '',
                name: ''
            },
            typeDict: [],
            totalPage: 0,
            dataList: [],
            dataListLoading: false,
            dataListSelections: [],
            addOrUpdateVisible: false,
            dataForm: {
                userId: null,
                type: null,
                action: 1,
                desc: ''
            },
            dataRule: {
                type: [
                    { required: true, message: '请选择积分类型', trigger: 'blur' }
                ],
                action: [
                    { required: true, message: '请选择变更类型', trigger: 'blur' }
                ]
            }
        }
    },
    components: {},
    activated () {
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
            let params = {role: 4, 'customer_null': false, _start: (this.queryParams.page-1)*this.queryParams.size, _limit: this.queryParams.size, _sort: 'id:DESC' }
            if (this.queryParams.nickname) {
                params['customer.nickname_contains'] = this.queryParams.nickname
            }
            if (this.queryParams.name) {
                params['customer.name_contains'] = this.queryParams.name
            }
            if (this.queryParams.startTime && this.queryParams.endTime && this.queryParams.startTime >= this.queryParams.endTime) {
                this.$message.error('开始时间应小于结束时间')
                return
            }
            if (this.queryParams.startTime) {
                params['customer.created_at_gte'] = this.queryParams.startTime
            }
            if (this.queryParams.endTime) {
                params['customer.created_at_lte'] = this.queryParams.endTime
            }
            this.$http.request('sys_users', params, false, true).then(({data}) => {
                if (data) {
                    this.dataList = data
                } else {
                    this.dataList = []
                }
                this.dataListLoading = false
            })
            this.handleFetchTotal()
        },
        handleFetchTotal() {
            let params = {}
            if (this.queryParams.nickname) {
                params['nickname_contains'] = this.queryParams.nickname
            }
            if (this.queryParams.name) {
                params['name_contains'] = this.queryParams.name
            }
            if (this.queryParams.startTime) {
                params['created_at_gte'] = this.queryParams.startTime
            }
            if (this.queryParams.endTime) {
                params['created_at_lte'] = this.queryParams.endTime
            }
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
        },
        handleShow(userId) {
            this.dataForm = {
                userId: userId,
                type: null,
                action: 1,
                desc: ''
            }
            this.showEdit = true
        },
        handleShowRecord(nickname) {
            this.$router.push({name: 'integral-list', params: {nickname: nickname}})
        },
        dataFormSubmit() {
            this.$refs['dataForm'].validate((valid) => {
                if (valid) {
                    this.$http.request('integrals_add', this.dataForm, false, true).then(({data}) => {
                        if (data && data.code == 0) {
                            this.$message.success('操作成功')
                            this.getDataList()
                            this.$set(this, 'showEdit', false)
                        } else {
                            this.$message.error(data.msg)
                        }
                    })
                }
            })
        },
    }
}
</script>
