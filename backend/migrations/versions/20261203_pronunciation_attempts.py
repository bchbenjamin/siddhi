"""Add pronunciation_attempts table for metadata-only speech practice logs."""

from typing import Sequence, Union
from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

revision: str = "20261203_pronunciation_attempts"
down_revision: Union[str, Sequence[str], None] = "20261123_student_login_binding"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "pronunciation_attempts",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column("school_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("schools.id", ondelete="RESTRICT"), nullable=False),
        sa.Column("student_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("students.id", ondelete="CASCADE"), nullable=False),
        sa.Column("word", sa.String(100), nullable=False),
        sa.Column("level", sa.Integer(), nullable=False),
        sa.Column("target_phonemes", sa.String(200), nullable=False),
        sa.Column("recognized_phonemes", sa.String(200), nullable=False),
        sa.Column("score", sa.Integer(), nullable=False),
        sa.Column("primary_tip", sa.Text(), nullable=True),
        sa.Column("attempted_at", sa.DateTime(timezone=True), nullable=False, server_default=sa.func.now()),
    )
    op.create_index("ix_pronunciation_attempts_school_id", "pronunciation_attempts", ["school_id"])
    op.create_index("ix_pronunciation_attempts_student_id", "pronunciation_attempts", ["student_id"])
    op.create_index("ix_pronunciation_attempts_attempted_at", "pronunciation_attempts", ["attempted_at"])


def downgrade() -> None:
    op.drop_index("ix_pronunciation_attempts_attempted_at", table_name="pronunciation_attempts")
    op.drop_index("ix_pronunciation_attempts_student_id", table_name="pronunciation_attempts")
    op.drop_index("ix_pronunciation_attempts_school_id", table_name="pronunciation_attempts")
    op.drop_table("pronunciation_attempts")
