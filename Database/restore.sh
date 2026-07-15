#!/bin/bash
echo "Restoring binary database dump..."
pg_restore -U "$POSTGRES_USER" -d "$POSTGRES_DB" -1 /tmp/back_up3.sql
echo "Database restored successfully!"