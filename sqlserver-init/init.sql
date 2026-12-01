IF NOT EXISTS (SELECT name FROM sys.databases WHERE name = 'AdminDB')
BEGIN
    CREATE DATABASE AdminDB;
END
GO
