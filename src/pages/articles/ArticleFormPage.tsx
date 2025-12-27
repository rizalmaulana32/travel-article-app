import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { articlesService } from '@/services/articles.service';
import { categoriesService } from '@/services/categories.service';
import { uploadService } from '@/services/upload.service';
import { useCategoriesStore } from '@/store';
import { FiLoader, FiUpload, FiX, FiArrowLeft } from 'react-icons/fi';

const articleSchema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters').max(100, 'Title is too long'),
  description: z.string().min(20, 'Description must be at least 20 characters').max(5000, 'Description is too long'),
  cover_image_url: z.string().url('Please enter a valid URL or upload an image'),
  category: z.string().min(1, 'Please select a category'),
});

type ArticleFormData = z.infer<typeof articleSchema>;

export function ArticleFormPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEditing = !!id;

  const [isLoading, setIsLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [imagePreview, setImagePreview] = useState<string>('');
  const { categories, setCategories } = useCategoriesStore();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<ArticleFormData>({
    resolver: zodResolver(articleSchema),
    defaultValues: {
      title: '',
      description: '',
      cover_image_url: '',
      category: '',
    },
  });

  const coverImageUrl = watch('cover_image_url');

  useEffect(() => {
    fetchCategories();
    if (isEditing) {
      fetchArticle();
    }
  }, [id]);

  useEffect(() => {
    if (coverImageUrl) {
      setImagePreview(coverImageUrl);
    }
  }, [coverImageUrl]);

  const fetchCategories = async () => {
    try {
      const response = await categoriesService.getCategories();
      setCategories(response.data);
    } catch (error) {
      toast.error('Failed to load categories');
    }
  };

  const fetchArticle = async () => {
    if (!id) return;
    try {
      setIsLoading(true);
      const response = await articlesService.getArticleById(id);
      const article = response.data;
      setValue('title', article.title);
      setValue('description', article.description);
      setValue('cover_image_url', article.cover_image_url);
      setValue('category', article.category?.id.toString() || '');
    } catch (error) {
      toast.error('Failed to load article');
      navigate('/articles');
    } finally {
      setIsLoading(false);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image size must be less than 5MB');
      return;
    }

    try {
      setIsUploading(true);
      const response = await uploadService.uploadFile(file);
      const imageUrl = response[0].url;

      // If it's a relative URL, prepend the API base URL
      const fullUrl = imageUrl.startsWith('http')
        ? imageUrl
        : `https://extra-brooke-yeremiadio-46b2183e.koyeb.app${imageUrl}`;

      setValue('cover_image_url', fullUrl);
      toast.success('Image uploaded successfully');
    } catch (error) {
      toast.error('Failed to upload image');
    } finally {
      setIsUploading(false);
    }
  };

  const onSubmit = async (data: ArticleFormData) => {
    try {
      setIsLoading(true);
      const payload = {
        ...data,
        category: parseInt(data.category),
      };

      if (isEditing && id) {
        await articlesService.updateArticle(id, payload);
        toast.success('Article updated successfully');
      } else {
        await articlesService.createArticle(payload);
        toast.success('Article created successfully');
      }
      navigate('/articles');
    } catch (error: unknown) {
      const err = error as { response?: { data?: { error?: { message?: string } } } };
      toast.error(err.response?.data?.error?.message || `Failed to ${isEditing ? 'update' : 'create'} article`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="container mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-8">
      <Button
        variant="ghost"
        size="sm"
        className="mb-6"
        onClick={() => navigate('/articles')}
      >
        <FiArrowLeft className="mr-2 h-4 w-4" />
        Back to Articles
      </Button>

      <Card>
        <CardHeader>
          <CardTitle>{isEditing ? 'Edit Article' : 'Create New Article'}</CardTitle>
          <CardDescription>
            {isEditing
              ? 'Update your travel story'
              : 'Share your amazing travel experience'}
          </CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit(onSubmit)}>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                placeholder="Enter article title"
                {...register('title')}
                disabled={isLoading}
              />
              {errors.title && (
                <p className="text-sm text-destructive">{errors.title.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="category">Category</Label>
              <Select
                value={watch('category')}
                onValueChange={(value) => setValue('category', value)}
                disabled={isLoading}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a category" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((category) => (
                    <SelectItem key={category.id} value={category.id.toString()}>
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.category && (
                <p className="text-sm text-destructive">{errors.category.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                placeholder="Tell your travel story..."
                className="min-h-[200px]"
                {...register('description')}
                disabled={isLoading}
              />
              {errors.description && (
                <p className="text-sm text-destructive">{errors.description.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label>Cover Image</Label>
              <div className="space-y-4">
                <div className="flex gap-2">
                  <Input
                    placeholder="Enter image URL or upload below"
                    {...register('cover_image_url')}
                    disabled={isLoading || isUploading}
                  />
                  <Label htmlFor="image-upload" className="cursor-pointer">
                    <div className="inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-10 px-4 py-2">
                      {isUploading ? (
                        <FiLoader className="h-4 w-4 animate-spin" />
                      ) : (
                        <>
                          <FiUpload className="mr-2 h-4 w-4" />
                          Upload
                        </>
                      )}
                    </div>
                  </Label>
                  <input
                    id="image-upload"
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleImageUpload}
                    disabled={isLoading || isUploading}
                  />
                </div>
                {errors.cover_image_url && (
                  <p className="text-sm text-destructive">
                    {errors.cover_image_url.message}
                  </p>
                )}
                {imagePreview && (
                  <div className="relative aspect-video overflow-hidden rounded-lg border">
                    <img
                      src={imagePreview}
                      alt="Preview"
                      className="w-full h-full object-cover"
                      onError={() => setImagePreview('')}
                    />
                    <Button
                      type="button"
                      variant="destructive"
                      size="icon"
                      className="absolute top-2 right-2"
                      onClick={() => {
                        setValue('cover_image_url', '');
                        setImagePreview('');
                      }}
                    >
                      <FiX className="h-4 w-4" />
                    </Button>
                  </div>
                )}
              </div>
            </div>

            <div className="flex gap-3 pt-4">
              <Button type="submit" disabled={isLoading || isUploading} className="flex-1">
                {isLoading && <FiLoader className="mr-2 h-4 w-4 animate-spin" />}
                {isEditing ? 'Update Article' : 'Publish Article'}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate('/articles')}
                disabled={isLoading}
              >
                Cancel
              </Button>
            </div>
          </CardContent>
        </form>
      </Card>
    </div>
  );
}
