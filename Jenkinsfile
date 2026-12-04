pipeline {
    agent any

    environment {
        SONAR_PROJECT_KEY = 'backend-sample'
        SONAR_PROJECT_NAME = 'backend-sample'
    }

    stages {
        stage('Checkout for Sonar Scan') {
            steps {
                sshagent(['backend-sample-key']) {
                    sh '''
                      rm -rf sonar-src
                      GIT_SSH_COMMAND="ssh -o StrictHostKeyChecking=no" \
                      git clone -b adding/Harbor https://github.com/akshayshetty7709-tech/Backend-sample.git sonar-src
                    '''
                }
            }
        }

 stages {
        stage('Checkout') {
            steps {
                git branch: 'adding/Harbor',
                    url: 'https://github.com/akshayshetty7709-tech/Backend-sample.git'
            }
        }

       stage('SonarQube Analysis') {
            steps {
                dir('sonar-src') {
                    script {
                        def scannerHome = tool 'SonarScanner'
                        // 'SonarQube' = server name in Manage Jenkins > System > SonarQube servers
                        withSonarQubeEnv('SonarQube') {
                            sh """
                              ${scannerHome}/bin/sonar-scanner \
                                -Dsonar.projectKey=${SONAR_PROJECT_KEY} \
                                -Dsonar.projectName='${SONAR_PROJECT_NAME}' \
                                -Dsonar.sources=. \
                                -Dsonar.exclusions=**/node_modules/**,**/dist/**,**/build/**,**/*.spec.*,**/*.test.*
                            """
                        }
                    }
                }
            }
        }

        stage('Quality Gate') {
            steps {
                // Needs a SonarQube webhook: <JENKINS_URL>/sonarqube-webhook/
                timeout(time: 5, unit: 'MINUTES') {
                    waitForQualityGate abortPipeline: true
                }
            }
        }
        stage('Add Environment File') {
            steps {
                sshagent(['backend-sample-key']) {
                    withCredentials([
                        file(credentialsId: 'backend-sample', variable: 'ENV_FILE')
                    ]) {
                        sh '''
                            scp -o StrictHostKeyChecking=no "$ENV_FILE" ubuntu@3.110.178.129:/home/ubuntu/Backend/.env
                            ssh -o StrictHostKeyChecking=no ubuntu@3.110.178.129 "chmod 600 /home/ubuntu/Backend/.env"
                        '''
                    }
                }
            }
        }

        stage('Deploy with Docker Compose') {
            steps {
                withCredentials([usernamePassword(
                    credentialsId: 'harbor-creds',
                    usernameVariable: 'H_USER',
                    passwordVariable: 'H_PASS'
                )]) {
                sshagent(['backend-sample-key']) {
                    sh '''
                    echo "$H_PASS" | ssh -o StrictHostKeyChecking=no ubuntu@52.66.201.222  \
                                "docker login 52.66.201.222  -u $H_USER --password-stdin"

                      ssh -A -o StrictHostKeyChecking=no ubuntu@52.66.201.222  "
                            set -e && \
                            cd /home/ubuntu/Backend && \
                            docker compose down || true && \
                            docker system prune -f && \
                            docker compose up --build -d
                             # Tag and push each image to Harbor
                            HARBOR=18.117.17.214/backend-sample
                            TAG=latest
                            docker tag backend-backend:latest $HARBOR/backend:$TAG
                            docker push $HARBOR/backed:$TAG
                        "
                    '''
                }
            }
        }
    }
}

    post {
        always {
            sh 'rm -rf sonar-src || true'
        }
    }
}
}
