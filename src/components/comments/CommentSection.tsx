import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { CommentItem } from './CommentItem';
import { commentsService } from '@/services/comments.service';
import { useCommentsStore, useAuthStore } from '@/store';
import type { Comment } from '@/types';
import { FiLoader } from 'react-icons/fi';

const commentSchema = z.object({
  content: z.string().min(1, 'Comment cannot be empty').max(500, 'Comment is too long'),
});

type CommentFormData = z.infer<typeof commentSchema>;

interface CommentSectionProps {
  articleId: number;
  initialComments?: Comment[];
}

export function CommentSection({ articleId, initialComments = [] }: CommentSectionProps) {
  const { comments, setComments, addComment, updateComment, removeComment } = useCommentsStore();
  const { isAuthenticated, user } = useAuthStore();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CommentFormData>({
    resolver: zodResolver(commentSchema),
  });

  useEffect(() => {
    setComments(initialComments);
  }, [initialComments, setComments]);

  const onSubmit = async (data: CommentFormData) => {
    try {
      setIsSubmitting(true);
      const response = await commentsService.createComment({
        content: data.content,
        article: articleId,
      });

      // Attach current user data to the new comment
      const commentWithUser = {
        ...response.data,
        user: user || undefined,
      };

      addComment(commentWithUser);
      reset();
      toast.success('Comment added successfully');
    } catch (error) {
      toast.error('Failed to add comment');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdate = async (id: string, content: string) => {
    try {
      const response = await commentsService.updateComment(id, content);
      updateComment(id, response.data);
      toast.success('Comment updated successfully');
    } catch (error) {
      toast.error('Failed to update comment');
      throw error;
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await commentsService.deleteComment(id);
      removeComment(id);
      toast.success('Comment deleted successfully');
    } catch (error) {
      toast.error('Failed to delete comment');
      throw error;
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-2xl font-semibold mb-4">
          Comments ({comments.length})
        </h3>
        <Separator />
      </div>

      {isAuthenticated && (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="comment">Add a comment</Label>
            <Textarea
              id="comment"
              placeholder="Share your thoughts..."
              className="min-h-[100px]"
              {...register('content')}
              disabled={isSubmitting}
            />
            {errors.content && (
              <p className="text-sm text-destructive">{errors.content.message}</p>
            )}
          </div>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting && <FiLoader className="mr-2 h-4 w-4 animate-spin" />}
            Post Comment
          </Button>
        </form>
      )}

      {!isAuthenticated && (
        <p className="text-center text-muted-foreground py-4">
          Please login to comment
        </p>
      )}

      <div className="space-y-4">
        {comments.length === 0 ? (
          <p className="text-center text-muted-foreground py-8">
            No comments yet. Be the first to comment!
          </p>
        ) : (
          comments.map((comment) => (
            <CommentItem
              key={comment.id}
              comment={comment}
              onUpdate={handleUpdate}
              onDelete={handleDelete}
            />
          ))
        )}
      </div>
    </div>
  );
}
