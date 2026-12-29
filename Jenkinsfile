pipeline {
    agent any

    options {
        timestamps()
        disableConcurrentBuilds()
        buildDiscarder(logRotator(numToKeepStr: '20'))
    }

    environment {
        AWS_REGION = 'ap-south-1'
        AWS_ACCOUNT_ID = '937934926018'
        ECR_REGISTRY = '937934926018.dkr.ecr.ap-south-1.amazonaws.com'

        BACKEND_REPO = 'liberty-insurance-backend'
        FRONTEND_REPO = 'liberty-insurance-frontend'
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm

                script {
                    env.GIT_SHA = sh(
                        script: 'git rev-parse --short HEAD',
                        returnStdout: true
                    ).trim()

                    def branch = env.BRANCH_NAME ?: env.GIT_BRANCH ?: ''
                    env.SOURCE_BRANCH = branch.replaceFirst('^origin/', '')

                    env.IMAGE_TAG = "${BUILD_NUMBER}-${env.GIT_SHA}"

                    echo "Branch: ${env.SOURCE_BRANCH}"
                    echo "Image Tag: ${env.IMAGE_TAG}"
                }
            }
        }

        stage('Frontend Build') {
            steps {
                dir('frontend') {
                    sh 'npm ci'
                    sh 'npm run build'
                }
            }
        }

        stage('Backend Validation') {
            steps {
                dir('backend') {
                    sh 'npm ci'
                    sh 'node --check src/server.js'
                }
            }
        }

        stage('Docker Build') {
            steps {
                sh '''
                    docker build --pull \
                      -t "$BACKEND_REPO:$IMAGE_TAG" ./backend

                    docker build --pull \
                      -t "$FRONTEND_REPO:$IMAGE_TAG" ./frontend
                '''
            }
        }

        stage('Trivy Security Scan') {
            steps {
                sh '''
                    trivy image --exit-code 1 \
                      --severity CRITICAL \
                      "$BACKEND_REPO:$IMAGE_TAG"

                    trivy image --exit-code 1 \
                      --severity CRITICAL \
                      "$FRONTEND_REPO:$IMAGE_TAG"
                '''
            }
        }

        stage('Push to AWS ECR') {
            when {
                expression {
                    env.SOURCE_BRANCH == 'main'
                }
            }

            steps {
                script {
                    def dockerConfig = "${WORKSPACE}/.docker-config-${BUILD_NUMBER}"

                    withEnv(["DOCKER_CONFIG=${dockerConfig}"]) {
                        try {
                            sh '''
                                set -e

                                mkdir -p "$DOCKER_CONFIG"

                                aws ecr get-login-password \
                                  --region "$AWS_REGION" |
                                docker login \
                                  --username AWS \
                                  --password-stdin "$ECR_REGISTRY"

                                docker tag "$BACKEND_REPO:$IMAGE_TAG" \
                                  "$ECR_REGISTRY/$BACKEND_REPO:$IMAGE_TAG"

                                docker tag "$FRONTEND_REPO:$IMAGE_TAG" \
                                  "$ECR_REGISTRY/$FRONTEND_REPO:$IMAGE_TAG"

                                docker push \
                                  "$ECR_REGISTRY/$BACKEND_REPO:$IMAGE_TAG"

                                docker push \
                                  "$ECR_REGISTRY/$FRONTEND_REPO:$IMAGE_TAG"
                            '''
                        } finally {
                            sh 'rm -rf "$DOCKER_CONFIG"'
                        }
                    }
                }
            }
        }
    }

    post {
        success {
            echo 'Liberty Insurance CI/CD Pipeline completed successfully.'
        }

        failure {
            echo 'Pipeline failed. Check the failed stage console output.'
        }

        always {
            echo 'Liberty Insurance Training Pipeline finished.'
        }
    }
}
