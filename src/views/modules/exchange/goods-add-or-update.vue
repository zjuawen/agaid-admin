<template>
    <div class="mod-articles-new">
        <el-row :gutter="20">
            <el-form :model="dataForm" :rules="dataRule" label-width="80px" ref="dataForm" @keyup.enter.native="dataFormSubmit()">
                <el-col :span="16">
                    <el-card>
                        <div slot="header" class="clearfix">
                            <span class="text-bold">物品信息</span>
                        </div>
                        <el-form-item label="物品名称" prop="name">
                            <el-input v-model="dataForm.name" placeholder="物品名称"></el-input>
                        </el-form-item>
                        <el-form-item label="物品类型" prop="type">
                            <el-radio-group v-model="dataForm.type" size="small">
                                <el-radio-button v-for="item in typeDict" :label="item.code">{{item.value}}</el-radio-button>
                            </el-radio-group>
                        </el-form-item>
                        <el-form-item label="兑换积分" prop="integral">
                            <el-input v-model="dataForm.integral" type="number" placeholder="兑换积分"></el-input>
                        </el-form-item>
                        <el-form-item label="库存数量" prop="number">
                            <el-input v-model="dataForm.number" type="number" placeholder="库存数量"></el-input>
                        </el-form-item>
                        <el-form-item label="开始时间" prop="start_time" class="wl-margin-bottom-xs">
                            <el-date-picker
                                v-model="dataForm.start_time"
                                type="datetime"
                                align="center"
                                value-format="yyyy-MM-dd HH:mm:ss"
                                placeholder="活动开始时间">
                            </el-date-picker>
                        </el-form-item>
                        <el-form-item label="结束时间" prop="end_time" class="wl-margin-bottom-xs">
                            <el-date-picker
                                v-model="dataForm.end_time"
                                type="datetime"
                                align="center"
                                value-format="yyyy-MM-dd HH:mm:ss"
                                placeholder="活动结束时间">
                            </el-date-picker>
                        </el-form-item>
                        <el-form-item label="内容" prop="content">
                            <tinymce v-model="dataForm.content"></tinymce>
                        </el-form-item>
                    </el-card>
                </el-col>
                <el-col :span="8">
                    <el-card class="wl-margin-bottom-sm">
                        <div class="flex flex-ai-center">
                            <el-button v-if="isAuth('exchange:goods:edit')&&!loading&&dataForm.published_at" class="flex-main" type="primary" @click="handlePublished(false)">下架</el-button>
                            <el-button v-else-if="!loading" class="flex-main" type="primary" :disabled="dataForm.id==0" @click="handlePublished(true)">上架</el-button>
                            <el-button class="flex-main" type="success" @click="dataFormSubmit">保存</el-button>
                        </div>
                    </el-card>
                    <el-card class="wl-margin-bottom-sm" :body-style="{padding: '10px'}">
                        <div slot="header" class="flex flex-ai-center">
                            <span class="flex-main"><span class="color-danger">* </span>封面图</span>
                            <el-button class="pull-right wl-padding-0" type="text" @click="handleShowMedia('image', 'image')">媒体库</el-button>
                        </div>
                        <el-form-item prop="image" label-width="0" class="wl-margin-bottom-0">
                            <el-upload
                                class="uploader flow-hide"
                                name="files"
                                accept="image/*"
                                :action="uploadAction"
                                :headers="uploadHeader"
                                :data="uploadData"
                                :show-file-list="false"
                                :on-preview="handlePreview"
                                :on-remove="handleRemove"
                                :on-success="handleUploadCallback">
                                <el-image 
                                    v-if="dataForm.image&&dataForm.image.id"
                                    class="w-full h-full"
                                    fit="contain"
                                    :src="attachmentPath + dataForm.image.id"  />
                                <i v-else class="el-icon-plus text-50 color-gray box-center"></i>
                            </el-upload>
                        </el-form-item>
                    </el-card>
                    <el-card label="信息" class="wl-margin-bottom-sm">
                        <div slot="header" class="clearfix">
                            <span>信息</span>
                        </div>
                        <div class="flex flex-ai-center wl-margin-bottom-lg">
                            <div class="flex-main">最近更新</div>
                            <div>{{handleDateView(dataForm.updated_at)||'-'}}</div>
                        </div>
                        <div class="flex flex-ai-center">
                            <div class="flex-main">作者</div>
                            <div>{{dataForm.author?(dataForm.author.username||'-'):'-'}}</div>
                        </div>
                    </el-card>
                </el-col>   
            </el-form>
        </el-row>
        <media :visible.sync="showMedia" :accept.sync="mediaAccept" @select="handleMediaCallback"></media>
        <el-image ref="previewEl" style="z-index: 101;width: 100%; height: 100%;display: none;" :src="dataForm.imagePath"></el-image>
    </div>
</template>

<script>
import { getUUID, treeDataTranslate } from '@/utils'
import { base } from '@/mixins/base'
export default {
    mixins: [ base ],
    inject: [ 'tabsCloseCurrentHandle' ],
    components: {  },
    data () {
        return {
            loading: true,
            typeDict: [],
            dataForm: {
                id: 0,
                name: '',
                type: 1,
                number: 1,
                content: '',
                start_time: '',
                end_time: '',
                images: {},
                author: {}
            },
            dataRule: {
                name: [
                    { required: true, message: '名称不能为空', trigger: 'blur' }
                ],
                type: [
                    { required: true, message: '请选择类型', trigger: 'blur' }
                ],
                integral: [
                    { required: true, message: '兑换积分不能为空', trigger: 'blur' }
                ],
                number: [
                    { required: true, message: '数量不能为空', trigger: 'blur' }
                ],
                start_time: [
                    { required: true, message: '开始时间不能为空', trigger: 'blur' }
                ],
                end_time: [
                    { required: true, message: '结束时间不能为空', trigger: 'blur' }
                ]
            }
        }
    },
    computed: {
      userId: {
        get () { return this.$store.state.user.id }
      }
    },
    created () {
        this.getDataDict(['exchange_goods_type'], () => {
            this.$set(this, 'typeDict', this.getDictByClassName('exchange_goods_type'))
        })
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
            this.dataForm.id = id
            if (this.dataForm.id) {
                this.$http.request(['exchangegoods_info', this.dataForm.id], {}, false, true).then(({data}) => {
                    if (data) {
                        this.dataForm = data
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
        // 上传完成回调
        handleUploadCallback(res, file, fileList) {
            if (res && res.length > 0) {
                let file = res[0]
                this.$set(this.dataForm, 'image', file)
            }
        },
        // 图片预览
        handlePreview() {
            this.$refs.previewEl.$el.firstChild.click()
        },
        // 删除图片
        handleRemove(file, fileList) {
            this.$set(this.dataForm, 'image', {})
        },
        // 表单提交
        dataFormSubmit () {
            this.$refs['dataForm'].validate((valid) => {
                if (valid) {
                    let submitData = JSON.parse(JSON.stringify(this.dataForm))
                    if (submitData.start_time >= submitData.end_time) {
                        this.$message.error('开始时间应小于结束时间')
                        return
                    }
                    if (submitData.number < 0) {
                        this.$message.error('库存数量应不小于0')
                        return
                    }
                    if (!submitData.image) {
                        this.$message.error('请上传封面图')
                        return
                    }
                    if (submitData.id) {
                        this.$http.request(['exchangegoods_update', submitData.id], submitData, false, true).then(({data}) => {
                            if (data && data.id) {
                                this.$message.success('保存成功')
                                this.handleInit(data.id)
                            } else {
                                this.$message.error(data.msg)
                            }
                        })
                    } else {
                        delete submitData['id']
                        submitData.published_at = null
                        submitData['author'] = this.userId
                        if (!submitData.image || !submitData.image.id) {
                            submitData.image = null
                        }
                        this.$http.request('exchangegoods_save', submitData, false, true).then(({data}) => {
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
        },
        // 上架
        handlePublished(isPublish) {
            let uri = isPublish ? 'exchangegoods_publish' : 'exchangegoods_unpublish'
            let msg = isPublish ? '确定要【上架】物品吗?':'确定要【下架】物品吗?'
            this.$confirm(msg, '提示', {
                confirmButtonText: '确定',
                cancelButtonText: '取消',
                type: 'warning'
            }).then(() => {
                if (isPublish) {
                    this.$http.request([uri, this.dataForm.id], {}, false).then(({data}) => {
                        if (data && data.id) {
                            this.$message.success('操作成功')
                            this.handleInit(data.id)
                        }
                    })
                } else {
                   this.$http.request([uri, this.dataForm.id], {}, false).then(({data}) => {
                        if (data && data.id) {
                            this.$message.success('操作成功')
                            this.handleInit(data.id)
                        }
                    }) 
                }
                
            }).catch(() => {})
        }
    }
}
</script>
<style lang="scss" scoped>

</style>