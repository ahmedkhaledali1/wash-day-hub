
import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogTrigger } from '@/components/ui/dialog';
import { Plus } from 'lucide-react';
import CategoryForm from './CategoryForm';
import CategoryItem from './CategoryItem';
import { useCategoryManagement } from './useCategoryManagement';

interface CategoryManagerProps {
  companyId: string;
  onCategoryChange: () => void;
}

const CategoryManager: React.FC<CategoryManagerProps> = ({ companyId, onCategoryChange }) => {
  const {
    categories,
    editingCategory,
    setEditingCategory,
    isAddDialogOpen,
    setIsAddDialogOpen,
    handleAddCategory,
    handleEditCategory,
    handleToggleActive,
    handleDeleteCategory,
  } = useCategoryManagement(companyId, onCategoryChange);

  return (
    <Card className="mb-6">
      <CardHeader>
        <div className="flex justify-between items-center">
          <CardTitle className="text-lg">Category Management</CardTitle>
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button size="sm">
                <Plus className="h-4 w-4 mr-2" />
                Add Category
              </Button>
            </DialogTrigger>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          {categories.map((category) => (
            <CategoryItem
              key={category.value}
              category={category}
              onToggleActive={handleToggleActive}
              onEdit={setEditingCategory}
              onDelete={handleDeleteCategory}
            />
          ))}
        </div>
      </CardContent>

      {/* Add Category Dialog */}
      <CategoryForm
        isOpen={isAddDialogOpen}
        onOpenChange={setIsAddDialogOpen}
        category={null}
        onSubmit={handleAddCategory}
        title="Add New Category"
        submitLabel="Add Category"
      />

      {/* Edit Category Dialog */}
      <CategoryForm
        isOpen={!!editingCategory}
        onOpenChange={() => setEditingCategory(null)}
        category={editingCategory}
        onSubmit={handleEditCategory}
        title="Edit Category"
        submitLabel="Update Category"
      />
    </Card>
  );
};

export default CategoryManager;
