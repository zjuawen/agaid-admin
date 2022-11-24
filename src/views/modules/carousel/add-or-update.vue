<template>
    <div class="mod-articles-new">
        <el-row :gutter="20">
            <el-form :model="dataForm" :rules="dataRule" ref="dataForm" @keyup.enter.native="dataFormSubmit()" label-width="60px">
                <el-col :span="8">
                    <el-card class="wl-margin-bottom-sm">
                        <div slot="header" class="clearfix">
                            <span class="text-bold">轮播信息</span>
                        </div>
                        <el-form-item label="类型" prop="type">
                            <selectStatus v-model="dataForm.type" class="w-full" keyName="carousel_type" />
                        </el-form-item>
                        <el-form-item label="描述">
                            <el-input v-model="dataForm.desc" type="textarea" :rows="6" placeholder="描述"></el-input>
                        </el-form-item>
                    </el-card>
                    <el-card class="wl-margin-bottom-sm">
                        <div class="flex flex-ai-center">
                            <el-button class="flex-main" type="success" @click="dataFormSubmit">保存</el-button>
                            <el-button class="flex-main" @click="handleCancel">取消</el-button>
                        </div>
                    </el-card>
                </el-col>
                <el-col :span="16">
                    <el-col :span="12" v-for="(item, index) in dataForm.medias">
                        <el-card class="wl-margin-bottom-sm wl-padding-bottom-sm" label="轮播图">
                            <div slot="header" class="clearfix">
                                <span>轮播图-{{index+1}}</span>
                                <i v-if="dataForm.medias.length>1" class="pull-right el-icon-delete-solid text-20 pointer" @click="handleDeleteItem(index)"></i>
                            </div>
                            <el-col :span="12">
                                <el-form-item label="标题">
                                    <el-input v-model="item.title" placeholder="标题"></el-input>
                                </el-form-item>
                            </el-col>
                            <!-- <el-col :span="12">
                                <el-form-item label="链接">
                                    <el-input v-model="item.url" placeholder="链接"></el-input>
                                </el-form-item>
                            </el-col> -->
                            <el-col :span="12">
                                <el-form-item label="排序">
                                    <el-input v-model="item.sort" type="number" placeholder="排序"></el-input>
                                </el-form-item>
                            </el-col>
                            <el-col :span="24">
                                <el-form-item label="关联">
                                    <el-select
                                        class="w-full"
                                        v-model="item.target"
                                        filterable
                                        remote
                                        clearable
                                        reserve-keyword
                                        placeholder="输入关键字搜索并选择已发布的文章"
                                        :remote-method="handleFetchArticle"
                                        :loading="articleLoading"
                                        @focus="cachedIndex=index"
                                        @change="handleChangeArticle">
                                        <el-option
                                            v-for="item in articleList"
                                            :key="item.id"
                                            :label="item.title||item.description"
                                            :value="item.id">
                                            <span style="float: right">{{ item.title||item.description }}</span>
                                        </el-option>
                                    </el-select>
                                </el-form-item>
                            </el-col>
                            <el-col :span="24">
                                <el-form-item>
                                    <template slot="label">
                                        <span><span class="color-danger">*</span>媒体</span>
                                    </template>
                                    <el-upload
                                        class="inline relative flow-hide"
                                        list-type="picture-card"
                                        name="files"
                                        :action="uploadAction"
                                        :headers="uploadHeader"
                                        :data="uploadData"
                                        :show-file-list="false"
                                        :on-preview="handlePreview"
                                        :on-success="handleUploadCallback">
                                        <template v-if="item.media&&item.media.id">
                                            <img v-if="handleGetMediaType(item.media.mime)=='image'" :src="attachmentPath+item.media.id" class="w-full" style="object-fit: contain;height: 100%;" :data-idx="index" @click="handleSetCached">
                                            <video v-elif="handleGetMediaType(item.media.mime)=='video'" class="w-full h-full" :ref="'file'+item.media.id" :src="attachmentPath + item.media.id"  @click="handleSetCached" />
                                        </template>
                                        <i v-else class="el-icon-plus text-50 color-gray box-center" :data-idx="index" @click="handleSetCached"></i>

                                    </el-upload>
                                    <el-button class="wl-padding-0" type="text" @click="handleShowMedia(index, 'image')">媒体库</el-button>
                                </el-form-item>
                            </el-col>
                            <el-col :span="12"></el-col>
                        </el-card>
                    </el-col>
                    <el-col :span="24">
                        <div class="text-center wl-margin-top-lg">
                            <i class="el-icon-circle-plus-outline text-30 color-gray pointer" @click="handleAddItem"></i>
                        </div>
                    </el-col>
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
            typeDict: [],
            typeUri: {
                'type_1': 'atnews_list',
                'type_2': 'professors_list',
                'type_3': 'articles_list'
            },
            typeInfoUri: {
                'type_1': 'atnews_info',
                'type_2': 'professors_info',
                'type_3': 'articles_info'
            },
            articleLoading: false,
            articleList: [],
            cachedIndex: null,
            dataForm: {
                id: 0,
                type: '1',
                desc: '',
                medias: [{
                    title: '',
                    url: '',
                    media: null,
                    article: null,
                    sort: 0,
                    __component: "sections.carousels-item"
                }]
            },
            dataRule: {
                type: [
                    { required: true, message: '分类不能为空', trigger: 'change' }
                ],
                medias: [
                    { required: true, message: '标题不能为空', trigger: 'blur' }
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
        this.getDataDict(['carousel_type'], () => {
            this.$set(this, 'typeDict', this.getDictByClassName('carousel_type'))
        })
    },
    activated () {
        if (this.$route.query.id) {
            this.handleInit(this.$route.query.id)
        }
    },
    mounted () {
    },
    methods: {
        // 获取详情
        handleInit (id) {
            this.articleList = []
            if (id) {
                this.$http.request(['carousels_info', id], {}, false, true).then(({data}) => {
                    if (data) {
                        data.type = data.type + ''
                        if (data.medias && data.medias.length > 0) {
                            data.medias.forEach(v => {
                                if (v.target) {
                                    this.handleFetchArticleInfo(data.type, v.target)
                                    // this.articleList.push(JSON.parse(JSON.stringify(v.article)))
                                    // v.article = v.article.id
                                }
                            })
                        }
                        this.dataForm = data
                    }
                })
            } else {
                this.$nextTick(() => {
                    this.$refs['dataForm'].resetFields()
                })
            }
        },
        // 获取文章
        handleFetchArticle(keyword) {
            if (!this.dataForm.type) {
                this.$message.error('请选择轮播类型')
                return
            }
            this.articleLoading = true
            let uri = this.typeUri['type_'+this.dataForm.type]
            let params = { _start: 0, _limit: 20 }
            if (keyword) {
                params['title_contains'] = keyword
            }
            if (this.dataForm.type == 2 || this.dataForm.type == 3) {
                params['state'] = 1
            }
            this.$http.request(uri, params, false, true).then(({data}) => {
                if (data) {
                    this.articleList = data
                } else {
                    this.articleList = []
                }
            }).finally(() => {
                this.$set(this, 'articleLoading', false)
            })
        },
        // 获取文章详情
        handleFetchArticleInfo(type, id) {
            if (!type) {
                return
            }
            let uri = this.typeInfoUri['type_'+type]
            this.$http.request([uri, id], {}, false, true).then(({data}) => {
                if (data) {
                    this.articleList.push(data)
                }
            })
        },
        handleChangeArticle(aid) {
            let article = this.articleList.find(v => {return v.id == aid})
            if (article && article.image) {
                this.$set(this.dataForm.medias[this.cachedIndex], 'media', article.image)
            }
        },
        handleSetCached(e) {
            this.cachedIndex = e.currentTarget.dataset.idx
        },
        handleShowMedia(key, accept) {
            this.mediaKey = key
            // this.mediaAccept = accept || ''
            this.mediaAccept = ''
            this.showMedia = true
        },
        // 媒体库选择
        handleMediaCallback(file) {
            this.$set(this.dataForm.medias[this.mediaKey], 'media', file)
        },
        // 上传完成回调
        handleUploadCallback(res, file, fileList) {
            if (res && res.length > 0) {
                let file = res[0]
                this.$set(this.dataForm.medias[this.cachedIndex], 'media', file)
            }
        },
        // 图片预览
        handlePreview() {
            this.$refs.previewEl.$el.firstChild.click()
        },
        handleAddItem() {
            this.dataForm.medias.push({
                title: '',
                url: '',
                media: null,
                article: null,
                sort: 0,
                __component: "sections.carousels-item"
            })
        },
        handleDeleteItem(idx) {
            this.dataForm.medias.splice(idx, 1)
        },
        // 表单提交
        dataFormSubmit () {
            this.$refs['dataForm'].validate((valid) => {
                if (valid) {
                    let submitData = JSON.parse(JSON.stringify(this.dataForm))
                    let isErr = false
                    submitData.medias.forEach((v, k) => {
                        if (v.target) {
                            if (v.target.id) {
                                v.target = v.target.id
                            }
                        } else {
                            v.target = null
                        }
                        if (!isErr && (!v.media || !v.media.id)) {
                            this.$message.error('轮播图-'+(k+1)+'图片不能为空')
                            isErr = true
                        }
                    })
                    if (isErr) {
                        return
                    }
                    if (submitData.id) {
                        this.$http.request(['carousels_update', submitData.id], submitData, false, true).then(({data}) => {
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
                        submitData.medias.forEach(v => {
                            v.sort = (+v.sort||0)
                            if (!v.article || v.article.id) {
                                v.article = null
                            }
                        })
                        this.$http.request('carousels_save', submitData, false, true).then(({data}) => {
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
        // 取消
        handleCancel() {
            this.tabsCloseCurrentHandle()
        }
    }
}
</script>
