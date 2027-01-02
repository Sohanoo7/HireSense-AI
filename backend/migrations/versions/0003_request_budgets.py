"""Persist API rate budgets."""

import sqlalchemy as sa
from alembic import op

revision = "0003_request_budgets"
down_revision = "0002_workspace_ownership"
branch_labels = None
depends_on = None


def upgrade():
    connection = op.get_bind()
    if not sa.inspect(connection).has_table("request_budgets"):
        op.create_table(
            "request_budgets",
            sa.Column("key", sa.String(64), primary_key=True),
            sa.Column("reset_at", sa.Integer(), nullable=False),
            sa.Column("count", sa.Integer(), nullable=False),
        )
        op.create_index("ix_request_budgets_reset_at", "request_budgets", ["reset_at"])


def downgrade():
    op.drop_table("request_budgets")
