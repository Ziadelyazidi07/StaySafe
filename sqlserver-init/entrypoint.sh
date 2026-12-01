#!/bin/bash
# Start SQL Server
/opt/mssql/bin/sqlservr &
SQLPID=$!

# Wait for SQL Server to be ready
echo "Waiting for SQL Server to start..."
for i in $(seq 1 60); do
    /opt/mssql-tools18/bin/sqlcmd -S localhost -U sa -P "$SA_PASSWORD" -Q "SELECT 1" -C -l 2 > /dev/null 2>&1
    if [ $? -eq 0 ]; then
        echo "SQL Server is ready after ${i}s"
        break
    fi
    sleep 2
done

# Run init script to create AdminDB
echo "Creating AdminDB if not exists..."
/opt/mssql-tools18/bin/sqlcmd -S localhost -U sa -P "$SA_PASSWORD" -C -Q "IF NOT EXISTS (SELECT name FROM sys.databases WHERE name = 'AdminDB') CREATE DATABASE AdminDB;" 2>/dev/null || true

echo "SQL Server initialization complete"

# Keep SQL Server running
wait $SQLPID
