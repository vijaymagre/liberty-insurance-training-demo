#!/usr/bin/env python3
\"\"\"Read-only IAM inventory helper. Requires boto3 and AWS CLI/SDK credentials.\"\"\"
import json
import boto3

iam = boto3.client("iam")
report = {"users": [], "roles": []}

for page in iam.get_paginator("list_users").paginate():
    for user in page["Users"]:
        report["users"].append({
            "user_name": user["UserName"],
            "created": user["CreateDate"].isoformat(),
            "password_last_used": user.get("PasswordLastUsed").isoformat()
                if user.get("PasswordLastUsed") else None,
        })

for page in iam.get_paginator("list_roles").paginate():
    for role in page["Roles"]:
        report["roles"].append({
            "role_name": role["RoleName"],
            "path": role["Path"],
            "created": role["CreateDate"].isoformat(),
        })

print(json.dumps(report, indent=2))
