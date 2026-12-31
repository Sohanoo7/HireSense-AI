"""Isolate recruiter records; leave legacy ownerless rows inaccessible."""
from alembic import op
import sqlalchemy as sa

revision = "0002_workspace_ownership"
down_revision = "0001_initial"
branch_labels = None
depends_on = None

def upgrade():
    # Revision 0001 historically used live metadata, so a new install may
    # already contain these columns. Existing databases need the additions.
    for table in ("candidates", "jobs"):
        columns = {c["name"] for c in sa.inspect(op.get_bind()).get_columns(table)}
        if "owner_id" not in columns:
            with op.batch_alter_table(table) as batch:
                batch.add_column(sa.Column("owner_id", sa.Integer(), nullable=True))
                batch.create_foreign_key(f"fk_{table}_owner", "users", ["owner_id"], ["id"])
                batch.create_index(f"ix_{table}_owner_id", ["owner_id"])

def downgrade():
    raise RuntimeError("Ownership migration is intentionally irreversible; restore a verified backup.")
