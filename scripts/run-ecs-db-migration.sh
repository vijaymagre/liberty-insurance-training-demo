#!/usr/bin/env bash
set -euo pipefail
REGION="${AWS_REGION:-ap-south-1}"
CLUSTER="${ECS_CLUSTER:-insurance-demo-cluster}"
TASK_FAMILY="${MIGRATION_TASK_FAMILY:-insurance-demo-backend}"
SUBNETS="${PRIVATE_SUBNET_IDS:?Set PRIVATE_SUBNET_IDS to the comma-separated private subnet IDs from CloudFormation output}"
SECURITY_GROUP="${APP_SECURITY_GROUP_ID:?Set APP_SECURITY_GROUP_ID to the backend/app task security group ID}"
TASK_ARN=$(aws ecs describe-task-definition --task-definition "$TASK_FAMILY" --region "$REGION" --query 'taskDefinition.taskDefinitionArn' --output text)
OVERRIDES='{"containerOverrides":[{"name":"backend","command":["node","src/migrate.js"]}]}'
TASK_ID=$(aws ecs run-task \
  --cluster "$CLUSTER" \
  --task-definition "$TASK_ARN" \
  --launch-type FARGATE \
  --network-configuration "awsvpcConfiguration={subnets=[$(echo "$SUBNETS" | sed 's/,/,/g')],securityGroups=[$SECURITY_GROUP],assignPublicIp=DISABLED}" \
  --overrides "$OVERRIDES" \
  --region "$REGION" \
  --query 'tasks[0].taskArn' --output text)
echo "Migration task: $TASK_ID"
aws ecs wait tasks-stopped --cluster "$CLUSTER" --tasks "$TASK_ID" --region "$REGION"
EXIT_CODE=$(aws ecs describe-tasks --cluster "$CLUSTER" --tasks "$TASK_ID" --region "$REGION" --query 'tasks[0].containers[0].exitCode' --output text)
aws ecs describe-tasks --cluster "$CLUSTER" --tasks "$TASK_ID" --region "$REGION" --query 'tasks[0].containers[0].{ExitCode:exitCode,Reason:reason}' --output table
[[ "$EXIT_CODE" == "0" ]] || { echo "Migration failed; inspect CloudWatch logs."; exit 1; }
