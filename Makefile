deploy_all_dev:
	npm run prepare-layer
	npm run build && sls deploy --stage dev --region ap-northeast-1
	
deploy_all_local:
	npm run build && sls offline --config serverless.local.yml --stage dev

deploy_all_func_dev:
	npm run build && sls deploy function -f furusato-main --stage dev --region ap-northeast-1

deploy_shimapo_main_func_dev:
	npm run build && sls deploy function -f shimapo-main --stage dev --region ap-northeast-1

DC=dynamo-docker-compose.yml
DC_DEV=docker-compose.dev.yml

up-dynamodb:
	docker-compose -f $(DC) down --volumes --rmi local
	docker-compose -f $(DC) up -d --force-recreate
	
tbl_product:
	aws dynamodb create-table \
  --table-name dtb_products \
  --attribute-definitions \
    AttributeName=user_request_id,AttributeType=S \
  --key-schema \
    AttributeName=user_request_id,KeyType=HASH \
  --billing-mode PAY_PER_REQUEST \
  --endpoint-url http://localhost:9010 \
  --region ap-northeast-1 \
  --tags Key=Environment,Value=local
# scan_tbls:
  aws dynamodb scan --table-name Products --endpoint-url http://localhost:9010 --region ap-northeast-1
aws dynamodb list-tables \
  --endpoint-url http://localhost:9010
