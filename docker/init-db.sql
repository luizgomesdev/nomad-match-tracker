CREATE USER svc_nomad WITH PASSWORD 'svc_nomad_dev' CREATEDB;
CREATE DATABASE nomad_dev OWNER svc_nomad;
GRANT ALL PRIVILEGES ON DATABASE nomad_dev TO svc_nomad;
