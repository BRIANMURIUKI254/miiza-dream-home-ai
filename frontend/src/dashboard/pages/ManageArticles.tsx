import { Newspaper } from 'lucide-react';
import { ManagePageType } from './ManagePageType';

export const ManageArticles = () => (
  <ManagePageType 
    pageType="articles" 
    title="Article & News" 
    icon={Newspaper}
    description="Manage articles and news pages"
  />
);

