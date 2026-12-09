from sqlalchemy import Column, ForeignKey, Integer, String
from sqlalchemy.orm import relationship

from .base import Base


class Category(Base):
    __tablename__ = "category"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    todo_id = Column(Integer, ForeignKey("todos.id"), nullable=False)
    color = Column(String, nullable=True)

    todo = relationship("Todo", back_populates="categories")
