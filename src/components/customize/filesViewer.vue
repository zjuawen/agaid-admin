<template>
    <el-image v-if="type=='image'" :src="handleSetFilePath(value)"></el-image>
    <video v-else-if="type=='video'" :ref="'video_'+value" :src="handleSetFilePath(value)"  />
</template>

<script>
export default {
    name: 'files-viewer',
    props: {
        value: {
            type: Number,
            default: 0
        },
        type: {
            type: String,
            default: 'image'
        }
    },
    model: {
        prop: 'value',
        event: 'setValue'
    },
    data() {
        return {
        }
    },
    computed: {
        
    },
    created () {
    },
    methods: {
        handleSetFilePath(id) {
          return this.$http.getUrl(['files_viewer', id])
        },
        isImageFile(url) {
            if (!url) {
                return false
            }
            //判断是否是图片 - strFilter必须是小写列举
            let filterStr = '.jpeg|.gif|.jpg|.png|.bmp|.pic|.svg|'
            if (url.indexOf('.') > -1) {
                let posi = url.lastIndexOf(".")
                let postfix = url.substring(posi, url.length) + '|'
                postfix = postfix.toLowerCase()
                if(filterStr.indexOf(postfix) > -1) {
                    return true;
                }
            }
            return false;
        },
        // 图片预览
        handlePreview(e, file) {
            e.currentTarget.parentElement.previousElementSibling.firstElementChild.click()
        }
    }
}
</script>
<style lang="scss" scoped>
    .file {
        &-image {
            &.clear:after {
                content: ".";
                display: block;
                clear: both;
                height: 0;
                font-size: 0;
                visibility: hidden;
            }
            &-item {
                position: relative;
                float: left;
                margin-right: 10px;
                margin-bottom: 10px;
                border-radius: 6px;
                overflow: hidden;
                &:after { 
                    content: '';
                    position: absolute;
                    width: 100%;
                    height: 100%;
                    left: 0;
                    top: 0;
                    background: rgba(0,0,0,0.5);
                    z-index: 10;
                    display: none;
                }
                &:hover .file-image-oper { display: block;}
                &:hover:after { display: block;}
            }
            &-oper { 
                position: absolute;
                width: 100%;
                text-align: center;
                top: 50%;
                left: 50%;
                transform: translate(-50%,-50%);
                color: #fff;
                font-size: 20px;
                display: none;
                cursor: pointer;
                z-index: 100;
            }
        }
        &-doc {
        }
        &-upload {
        }
    }
</style>
