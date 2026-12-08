"""habit time block

Revision ID: 7c2e9b4a1f30
Revises: d70d07199f1d
Create Date: 2026-12-08 17:00:00.000000

"""

from alembic import op

revision = "7c2e9b4a1f30"
down_revision = "d70d07199f1d"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.execute("ALTER TABLE habit ADD COLUMN time_block JSONB")


def downgrade() -> None:
    op.execute("ALTER TABLE habit DROP COLUMN time_block")
