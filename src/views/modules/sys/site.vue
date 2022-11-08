<template>
    <div class="mod-articles-new">
        <el-row :gutter="20">
            <el-form :model="dataForm" :rules="dataRule" ref="dataForm" @keyup.enter.native="dataFormSubmit()" label-width="80px">
                <el-col :span="12">
                    <el-card class="wl-margin-bottom-sm" label="站点信息">
                        <div slot="header" class="clearfix">
                            设置
                        </div>
                        <el-form-item label="热门搜索" class="wl-margin-bottom-xs">
                            <el-input v-model="dataForm.search_keywords" type="textarea" rows="3" placeholder="热门搜索关键词"></el-input>
                            <div class="color-gray">*关键词以’|‘分开，:1表示高亮显示；</div>
                        </el-form-item>
                        <el-form-item class="wl-margin-bottom-xs">
                            <el-button type="success" @click="dataFormSubmit">保存</el-button>
                        </el-form-item>
                    </el-card>
                </el-col>
            </el-form>
        </el-row>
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
            cachedIndex: null,
            dataListLoading: false,
            dataForm: {
                search_keywords: ''
            },
            dataRule: {
            }
        }
    },
    created () {
    },
    activated () {
        this.handleInit()
    },
    mounted () {
    },
    methods: {
        // 获取详情
        handleInit () {
            this.$http.request('site_config', {}, false, true).then(({data}) => {
                if (data) {
                    this.dataForm = data
                }
            }).catch((e) => {
                
            })
        },
        // 表单提交
        dataFormSubmit () {
            this.$refs['dataForm'].validate((valid) => {
                if (valid) {
                    let submitData = JSON.parse(JSON.stringify(this.dataForm))
                    this.$http.request('site_config_save', submitData, false, false).then(({data}) => {
                        if (data && data.id) {
                            this.handleInit()
                            this.$message.success('保存成功')
                        } else {
                            this.$message.error(data.msg)
                        }
                    })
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
