deploy_all_dev:
	npm run prepare-layer
	npm run build && sls deploy --stage dev --region ap-northeast-1
	
deploy_all_local:
	npm run build && sls offline --config serverless.local.yml --stage dev

deploy_all_func_dev:
	npm run build && sls deploy function -f furusato-main --stage dev --region ap-northeast-1

deploy_shimapo_main_func_dev:
	npm run build && sls deploy function -f shimapo-main --stage dev --region ap-northeast-1

