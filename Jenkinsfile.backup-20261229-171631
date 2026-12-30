pipeline {
  agent any
  options { timestamps(); disableConcurrentBuilds(); buildDiscarder(logRotator(numToKeepStr: '20')) }
  environment {
    AWS_REGION = 'ap-south-1'
    AWS_ACCOUNT_ID = credentials('aws-account-id')
    BACKEND_REPO = 'insurance-demo-backend'
    FRONTEND_REPO = 'insurance-demo-frontend'
    ECS_CLUSTER = 'insurance-demo-cluster'
    ECS_BACKEND_SERVICE = 'backend'
    ECS_FRONTEND_SERVICE = 'frontend'
    IMAGE_TAG = "${BUILD_NUMBER}-${GIT_COMMIT.take(7)}"
    ECR_REGISTRY = "${AWS_ACCOUNT_ID}.dkr.ecr.${AWS_REGION}.amazonaws.com"
  }
  stages {
    stage('Checkout') { steps { checkout scm } }
    stage('Frontend build') {
      steps {
        dir('frontend') {
          sh 'npm ci'
          sh 'npm run build'
        }
      }
    }
    stage('Backend validation') {
      steps {
        dir('backend') {
          sh 'npm ci'
          sh 'node --check src/server.js'
        }
      }
    }
    stage('Docker build') {
      steps {
        sh 'docker build --pull -t $BACKEND_REPO:$IMAGE_TAG ./backend'
        sh 'docker build --pull -t $FRONTEND_REPO:$IMAGE_TAG ./frontend'
      }
    }
    stage('Trivy security scan') {
      steps {
        sh 'trivy image --exit-code 1 --severity CRITICAL $BACKEND_REPO:$IMAGE_TAG'
        sh 'trivy image --exit-code 1 --severity CRITICAL $FRONTEND_REPO:$IMAGE_TAG'
      }
    }
    stage('Push ECR') {
      when { branch 'main' }
      steps {
        withAWS(region: env.AWS_REGION, credentials: 'aws-credentials') {
          sh 'aws ecr get-login-password --region $AWS_REGION | docker login --username AWS --password-stdin $ECR_REGISTRY'
          sh 'docker tag $BACKEND_REPO:$IMAGE_TAG $ECR_REGISTRY/$BACKEND_REPO:$IMAGE_TAG'
          sh 'docker tag $FRONTEND_REPO:$IMAGE_TAG $ECR_REGISTRY/$FRONTEND_REPO:$IMAGE_TAG'
          sh 'docker push $ECR_REGISTRY/$BACKEND_REPO:$IMAGE_TAG'
          sh 'docker push $ECR_REGISTRY/$FRONTEND_REPO:$IMAGE_TAG'
        }
      }
    }
    stage('Deploy ECS Fargate') {
      when { branch 'main' }
      steps {
        withAWS(region: env.AWS_REGION, credentials: 'aws-credentials') {
          sh 'aws ecs update-service --cluster $ECS_CLUSTER --service $ECS_BACKEND_SERVICE --force-new-deployment'
          sh 'aws ecs update-service --cluster $ECS_CLUSTER --service $ECS_FRONTEND_SERVICE --force-new-deployment'
          sh 'aws ecs wait services-stable --cluster $ECS_CLUSTER --services $ECS_BACKEND_SERVICE $ECS_FRONTEND_SERVICE'
        }
      }
    }
  }
  post { always { echo 'Insurance demo CI/CD pipeline finished.' } }
}
