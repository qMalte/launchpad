pipeline {
    agent any

    environment {
        DOCKER_IMAGE = 'shipkit'
        DOCKER_TAG = "${env.BUILD_NUMBER}"
        // DOCKER_REGISTRY = 'your-registry.com'
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Install Dependencies') {
            steps {
                sh 'npm ci'
            }
        }

        stage('Build Shared') {
            steps {
                sh 'npm run build:shared'
            }
        }

        stage('Build SDK') {
            steps {
                sh 'npm run build:sdk'
            }
        }

        stage('Build Backend') {
            steps {
                sh 'npm run build:backend'
            }
        }

        stage('Build Frontend') {
            steps {
                sh 'npm run build:frontend'
            }
        }

        stage('Docker Build') {
            steps {
                script {
                    docker.build("${DOCKER_IMAGE}:${DOCKER_TAG}")
                    docker.build("${DOCKER_IMAGE}:latest")
                }
            }
        }

        // stage('Docker Push') {
        //     steps {
        //         script {
        //             docker.withRegistry("https://${DOCKER_REGISTRY}", 'docker-credentials') {
        //                 docker.image("${DOCKER_IMAGE}:${DOCKER_TAG}").push()
        //                 docker.image("${DOCKER_IMAGE}:latest").push()
        //             }
        //         }
        //     }
        // }
    }

    post {
        always {
            cleanWs()
        }
        success {
            echo "Build successful: ${DOCKER_IMAGE}:${DOCKER_TAG}"
        }
        failure {
            echo 'Build failed'
        }
    }
}
