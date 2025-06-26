# HKFR on Cloud Dev Guide: Developing on Cloud

## Working on Google Cloud

Here is what you need to work on the Google Cloud:

* Set up Google Cloud SDK
* Login to Google Cloud (Authentication)
* Access services (GKE, Cloud SQL)

## Requirements:

Please install following tools in your environment.

1. Google Cloud SDK: https://cloud.google.com/sdk/docs/install-sdk
2. Kubectl: https://kubernetes.io/docs/tasks/tools/
3. Docker: https://docs.docker.com/engine/install/
4. pgcli: https://github.com/dbcli/pgcli
5. cloud-sql-proxy: https://github.com/GoogleCloudPlatform/cloud-sql-proxy
6. helm: https://helm.sh/docs/intro/install/

**Optional** If you are working on Infrastructure code, please also install following tools:
1. Terraform: https://developer.hashicorp.com/terraform/tutorials/aws-get-started/install-cli
2. Terragrunt: https://terragrunt.gruntwork.io/

## Set up Google Cloud 

### Install CLI

Please go to: https://cloud.google.com/sdk/docs/install-sdk to install google cloud sdk on your operating system

### Join Google cloud project

The cloud project we are using is [Link to GCP Project csc301-chkl](https://console.cloud.google.com/welcome/new?inv=1&invt=Ab07Tg&project=csc301-chkl)
Please contact Zhen Yuan (zhen.yuan@mail.utoronto.ca) so he can add you as a developer in the google cloud project 

### Authentication

Please run following in your shell to authenticate to google

```bash
gcloud auth login
```

A web page will pop and ask you to login into google. After you loging and click `yes`. Your shell will show you that you are authenticated.

### Configure ADC with your Google Account

You need to run following command for you locally developed application to authenticate to google.

```
gcloud auth application-default login
```


## Cloud SQL

Google Cloud SQL by default block public access. Both application and developers need to use a proxy to connect to cloud sql.

For dev's laptop, we need to install cloud-sql-proxy and pgcli

On MacOS:

```bash
brew install cloud-sql-proxy
brew install pgcli
```

For application, we need to install Cloud SQL connector:

* node.js: https://github.com/GoogleCloudPlatform/cloud-sql-nodejs-connector
* python: https://github.com/GoogleCloudPlatform/cloud-sql-python-connector
* java: https://github.com/GoogleCloudPlatform/cloud-sql-jdbc-socket-factory

### Connect to PG Database

Open a terminal tab, run following command
```
gcloud auth application-default login
cloud-sql-proxy --address 127.0.0.1 --port 45678 csc301-chkl:us-central1:db-chkl-us-central1-testing
```

Open another tab, use pgcli to connect to databases

```
pgcli -h 127.0.0.1 -p 45678 -u chkl -d playground
```

Please ask password from Zhen Yuan. You may also export password into an environment variable `PGPASSWORD` so you do not have to manully paste password

After login, you should see following:

```bash
❯ pgcli -h 127.0.0.1 -p 45678 -u chkl -d playground
Password for chkl:
Using local time zone America/Toronto (server uses UTC)
Use `set time zone <TZ>` to override, or set `use_local_timezone = False` in the config
Server: PostgreSQL 16.9
Version: 4.3.0
Home: http://pgcli.com
chkl@127.0.0.1:playground> \dt;
+--------+------+------+-------+
| Schema | Name | Type | Owner |
|--------+------+------+-------|
+--------+------+------+-------+
SELECT 0
Time: 0.067s
chkl@127.0.0.1:playground>
```

We created another 3 databases for actual hkfr workload, they are:

* chkl_prod
* chkl_staging
* chkl_testing


## Kubernetes Cluster

### Connect to Kubernetes Cluster

```k9s
gcloud container clusters get-credentials chkl-us-central1-testing --region us-central1 --project csc301-chkl --dns-endpoint
kubectl get nodes
# Or you may use k9s
k9s
```


