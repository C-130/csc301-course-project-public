output "db_password" {
  value     = module.postgresql-db[0].generated_user_password
  sensitive = true
}