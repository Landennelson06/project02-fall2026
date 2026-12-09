
"""
Simple FastAPI Starter - TODO API
==================================

This is a minimal FastAPI example, designed for beginners.
It shows the basic structure of a REST API with database access.
"""

# Step 1: Import what we need
import os
from datetime import datetime
from typing import List, Optional

from dotenv import load_dotenv
from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field
from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine
from sqlalchemy.future import select
from sqlalchemy.orm import sessionmaker, selectinload

from models import Base, Todo, Category

# Step 2: Load environment variables
load_dotenv()

# Step 3: Connect to the database
DATABASE_URL = os.getenv("DATABASE_URL")

engine = create_async_engine(DATABASE_URL, echo=False)

AsyncSessionLocal = sessionmaker(
    engine,
    class_=AsyncSession,
    expire_on_commit=False
)


# Step 4: Database session dependency
async def get_db():
    async with AsyncSessionLocal() as session:
        yield session


# Step 5: Define request and response schemas

class CategoryCreate(BaseModel):
    name: str
    color: str


class CategoryResponse(BaseModel):
    id: int
    name: str
    color: str

    class Config:
        from_attributes = True


class TodoBase(BaseModel):
    title: str
    description: Optional[str] = None
    completed: bool = False
    categories: List[CategoryCreate] = Field(default_factory=list)


class TodoCreate(TodoBase):
    pass


class TodoUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    completed: Optional[bool] = None
    categories: Optional[List[CategoryCreate]] = None


class TodoResponse(TodoBase):
    id: int
    created_at: datetime
    updated_at: datetime
    categories: List[CategoryResponse] = Field(default_factory=list)

    class Config:
        from_attributes = True


# Step 6: Create the FastAPI app
app = FastAPI(
    title="TODO API",
    description="A simple CRUD API for managing TODO items"
)


# Step 7: Create database tables on startup
@app.on_event("startup")
async def create_tables():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    print("Database tables created successfully")


# Step 8: Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Step 9: API endpoints

# READ: Get all todos
@app.get("/todos", response_model=List[TodoResponse])
async def get_all_todos(db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(Todo).options(selectinload(Todo.categories))
    )

    todos = result.scalars().all()
    return todos


# READ: Get a single todo by ID
@app.get("/todos/{todo_id}", response_model=TodoResponse)
async def get_todo(todo_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(Todo)
        .options(selectinload(Todo.categories))
        .where(Todo.id == todo_id)
    )

    todo = result.scalar_one_or_none()

    if todo is None:
        raise HTTPException(
            status_code=404,
            detail=f"Todo with ID {todo_id} not found"
        )

    return todo


# Step 10: CREATE a new todo
@app.post("/todos", response_model=TodoResponse, status_code=201)
async def create_todo(todo: TodoCreate, db: AsyncSession = Depends(get_db)):
    db_todo = Todo(
        title=todo.title,
        description=todo.description,
        completed=todo.completed,
    )

    db_todo.categories = [
        Category(
            name=category.name,
            color=category.color
        )
        for category in todo.categories
    ]

    db.add(db_todo)
    await db.commit()
    await db.refresh(db_todo)

    return db_todo


# Step 11: UPDATE an existing todo
@app.patch("/todos/{todo_id}", response_model=TodoResponse)
async def patch_todo(
    todo_id: int,
    todo_update: TodoUpdate,
    db: AsyncSession = Depends(get_db)
):
    result = await db.execute(
        select(Todo)
        .options(selectinload(Todo.categories))
        .where(Todo.id == todo_id)
    )

    db_todo = result.scalar_one_or_none()

    if db_todo is None:
        raise HTTPException(
            status_code=404,
            detail=f"Todo with ID {todo_id} not found"
        )

    update_data = todo_update.model_dump(exclude_unset=True)

    if "categories" in update_data:
        db_todo.categories = [
            Category(
                name=category["name"],
                color=category["color"]
            )
            for category in update_data.pop("categories")
        ]

    for field, value in update_data.items():
        setattr(db_todo, field, value)

    db_todo.updated_at = datetime.utcnow()

    await db.commit()
    await db.refresh(db_todo)

    return db_todo


# Step 12: DELETE a todo
@app.delete("/todos/{todo_id}", status_code=204)
async def delete_todo(todo_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(Todo).where(Todo.id == todo_id)
    )

    db_todo = result.scalar_one_or_none()

    if db_todo is None:
        raise HTTPException(
            status_code=404,
            detail=f"Todo with ID {todo_id} not found"
        )

    await db.delete(db_todo)
    await db.commit()

    return None


# Step 13: Serve static files
static_dir = os.path.join(
    os.path.dirname(__file__),
    "..",
    "static"
)

if os.path.exists(static_dir):
    app.mount(
        "/assets",
        StaticFiles(directory=os.path.join(static_dir, "assets")),
        name="assets"
    )

    @app.get("/{full_path:path}")
    async def serve_spa(full_path: str):
        index_path = os.path.join(static_dir, "index.html")

        if os.path.exists(index_path):
            return FileResponse(index_path)

        raise HTTPException(
            status_code=404,
            detail="Frontend not found"
        )


# Step 14: Run the server
if __name__ == "__main__":
    import uvicorn

    uvicorn.run(
        app,
        host="0.0.0.0",
        port=8000
    )
