#!/usr/bin/env bash
set -euo pipefail
STACK_NAME="${STACK_NAME:-insurance-demo}"
REGION="${AWS_REGION:-ap-south-1}"
TEMPLATE="infra/cloudformation/insurance-platform.yaml"

aws sts get-caller-identity --region "$REGION"
aws cloudformation validate-template --template-body "file://${TEMPLATE}" --region "$REGION"
aws cloudformation deploy \
  --template-file "$TEMPLATE" \
  --stack-name "$STACK_NAME" \
  --region "$REGION" \
  --capabilities CAPABILITY_IAM \
  --parameter-overrides ProjectName=insurance-demo \
  --no-fail-on-empty-changeset
aws cloudformation describe-stacks --stack-name "$STACK_NAME" --region "$REGION" \
  --query 'Stacks[0].Outputs' --output table
