import { Link } from 'react-router-dom';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { FiCalendar, FiMessageCircle } from 'react-icons/fi';
import type { Article } from '@/types';

interface ArticleCardProps {
  article: Article;
}

export function ArticleCard({ article }: ArticleCardProps) {
  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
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

  return (
    <Card className="group overflow-hidden hover:shadow-lg transition-all duration-300 flex flex-col h-full">
      <div className="aspect-video overflow-hidden">
        <img
          src={article.cover_image_url}
          alt={article.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          onError={(e) => {
            const target = e.target as HTMLImageElement;
            target.src = 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=800';
          }}
        />
      </div>
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2 mb-2">
          {article.category && (
            <Badge variant="secondary">{article.category.name}</Badge>
          )}
        </div>
        <Link to={`/articles/${article.documentId}`}>
          <h3 className="font-semibold text-xl line-clamp-2 group-hover:text-primary transition-colors">
            {article.title}
          </h3>
        </Link>
      </CardHeader>
      <CardContent className="flex-grow">
        <p className="text-muted-foreground line-clamp-3 text-sm">
          {article.description}
        </p>
      </CardContent>
      <CardFooter className="flex items-center justify-between pt-3 border-t mt-auto">
        <div className="flex items-center gap-2">
          <Avatar className="h-8 w-8">
            <AvatarFallback className="text-xs bg-primary/10">
              {article.user?.username ? getInitials(article.user.username) : 'U'}
            </AvatarFallback>
          </Avatar>
          <div className="flex flex-col">
            <span className="text-sm font-medium">{article.user?.username || 'Anonymous'}</span>
            <div className="flex items-center gap-3 text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <FiCalendar className="h-3 w-3" />
                {formatDate(article.createdAt)}
              </span>
              {article.comments && article.comments.length > 0 && (
                <span className="flex items-center gap-1">
                  <FiMessageCircle className="h-3 w-3" />
                  {article.comments.length}
                </span>
              )}
            </div>
          </div>
        </div>
        <Button variant="ghost" size="sm" asChild>
          <Link to={`/articles/${article.documentId}`}>Read More</Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
