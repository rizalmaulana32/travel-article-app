import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { CommentSection } from '@/components/comments/CommentSection';
import { articlesService } from '@/services/articles.service';
import { useArticlesStore, useAuthStore } from '@/store';
import {
  FiCalendar,
  FiEdit,
  FiTrash2,
  FiShare2,
  FiArrowLeft,
  FiMoreVertical,
} from 'react-icons/fi';
import { FaFacebook, FaTwitter, FaWhatsapp, FaLinkedin } from 'react-icons/fa';

export function ArticleDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { currentArticle, setCurrentArticle, setLoading, isLoading } = useArticlesStore();
  const { user } = useAuthStore();
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (id) {
      fetchArticle();
    }
  }, [id]);

  const fetchArticle = async () => {
    if (!id) return;
    try {
      setLoading(true);
      const response = await articlesService.getArticleById(id);
      setCurrentArticle(response.data);
    } catch (error) {
      toast.error('Failed to load article');
      navigate('/articles');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!id || !confirm('Are you sure you want to delete this article?')) return;

    try {
      setIsDeleting(true);
      await articlesService.deleteArticle(id);
      toast.success('Article deleted successfully');
      navigate('/articles');
    } catch (error) {
      toast.error('Failed to delete article');
    } finally {
      setIsDeleting(false);
    }
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const shareUrl = window.location.href;
  const shareTitle = currentArticle?.title || '';

  const shareLinks = {
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`,
    twitter: `https://twitter.com/intent/tweet?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(shareTitle)}`,
    whatsapp: `https://wa.me/?text=${encodeURIComponent(shareTitle + ' ' + shareUrl)}`,
    linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`,
  };

  const copyLink = () => {
    navigator.clipboard.writeText(shareUrl);
    toast.success('Link copied to clipboard!');
  };

  const isOwner = currentArticle?.user?.id === user?.id;

  if (isLoading) {
    return (
      <div className="container mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-8">
        <Skeleton className="h-8 w-24 mb-6" />
        <Skeleton className="h-12 w-3/4 mb-4" />
        <Skeleton className="h-6 w-full mb-8" />
        <Skeleton className="aspect-video w-full mb-8" />
        <Skeleton className="h-4 w-full mb-2" />
        <Skeleton className="h-4 w-full mb-2" />
        <Skeleton className="h-4 w-2/3" />
      </div>
    );
  }

  if (!currentArticle) {
    return null;
  }

  return (
    <div className="container mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-8">
      <Button
        variant="ghost"
        size="sm"
        className="mb-6"
        onClick={() => navigate('/articles')}
      >
        <FiArrowLeft className="mr-2 h-4 w-4" />
        Back to Articles
      </Button>

      <article className="space-y-6">
        <div className="space-y-4">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              {currentArticle.category && (
                <Badge variant="secondary" className="mb-3">
                  {currentArticle.category.name}
                </Badge>
              )}
              <h1 className="text-4xl md:text-5xl font-bold leading-tight mb-4">
                {currentArticle.title}
              </h1>
            </div>
            {isOwner && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon">
                    <FiMoreVertical className="h-5 w-5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem asChild>
                    <Link to={`/articles/${id}/edit`}>
                      <FiEdit className="mr-2 h-4 w-4" />
                      Edit Article
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={handleDelete}
                    disabled={isDeleting}
                    className="text-destructive"
                  >
                    <FiTrash2 className="mr-2 h-4 w-4" />
                    Delete Article
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>

          <div className="flex items-center gap-4">
            <Avatar className="h-12 w-12">
              <AvatarFallback className="bg-primary/10">
                {currentArticle.user?.username
                  ? getInitials(currentArticle.user.username)
                  : 'U'}
              </AvatarFallback>
            </Avatar>
            <div>
              <p className="font-medium">
                {currentArticle.user?.username || 'Anonymous'}
              </p>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <FiCalendar className="h-3 w-3" />
                <span>{formatDate(currentArticle.createdAt)}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="aspect-video overflow-hidden rounded-lg">
          <img
            src={currentArticle.cover_image_url}
            alt={currentArticle.title}
            className="w-full h-full object-cover"
            onError={(e) => {
              const target = e.target as HTMLImageElement;
              target.src = 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=1200';
            }}
          />
        </div>

        <div className="prose prose-lg max-w-none">
          <p className="text-lg leading-relaxed whitespace-pre-wrap">
            {currentArticle.description}
          </p>
        </div>

        <Separator />

        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold">Share this article</h3>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="icon"
              onClick={() => window.open(shareLinks.facebook, '_blank')}
              title="Share on Facebook"
            >
              <FaFacebook className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              onClick={() => window.open(shareLinks.twitter, '_blank')}
              title="Share on Twitter"
            >
              <FaTwitter className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              onClick={() => window.open(shareLinks.whatsapp, '_blank')}
              title="Share on WhatsApp"
            >
              <FaWhatsapp className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              onClick={() => window.open(shareLinks.linkedin, '_blank')}
              title="Share on LinkedIn"
            >
              <FaLinkedin className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="icon" onClick={copyLink} title="Copy link">
              <FiShare2 className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <Separator />

        <CommentSection
          articleId={currentArticle.id}
          initialComments={currentArticle.comments || []}
        />
      </article>
    </div>
  );
}
