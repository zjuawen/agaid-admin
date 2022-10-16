<template>
	<div ref="home_content" class="mod-home" style="min-height: 500px;">
		<div class="box-center">
			<div class="text-center text-h1 wl-margin-top-sm color-info">助农小程序管理平台</div>
		</div>
	</div>
</template>

<script>
	import { base } from '@/mixins/base'
    import elementResizeDetectorMaker from 'element-resize-detector'
	export default {
		mixins: [ base ],
	    components: { },
	    data () {
	      	return {
               
	      	}
	    },
        mounted () {
            this.erd = elementResizeDetectorMaker()
        },
	    created () {
	    },
	    activated () {
            this.mainContent = this.$refs.home_content
	    },
	    methods: {
	    }
	}
</script>

<style lang="scss" scoped>
	.mod-home {
		line-height: 1.5;
	}
	.rank-view {
		.flex-main { min-height: 100%;}
		.box-card { height: 100%;}
	}
	.top-list {
		padding: 8px 0;
		cursor: pointer;
		&-header {
			font-size: 14px;
		    font-weight: bold;
		    margin-bottom: 10px;
		}
		.sort {
			width: 20px;height: 20px;line-height: 20px;text-align: center;border-radius: 50%;background-color: #F5F5F5;margin-right: 20px;
			&.active { background-color: #354557;color: #ffffff;}
		}
		.tag {
			margin: 0 10px;
		}
		.count {
			min-width: 50px;text-align: right;
		}
	}
</style>
