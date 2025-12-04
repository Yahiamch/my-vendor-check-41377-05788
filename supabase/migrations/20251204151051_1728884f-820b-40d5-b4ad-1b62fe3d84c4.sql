-- Create banned_users table
CREATE TABLE public.banned_users (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  banned_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  reason TEXT
);

-- Enable RLS
ALTER TABLE public.banned_users ENABLE ROW LEVEL SECURITY;

-- Only admins can manage banned users
CREATE POLICY "Only admins can view banned users"
ON public.banned_users
FOR SELECT
USING (has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'moderator'::app_role));

CREATE POLICY "Only admins can ban users"
ON public.banned_users
FOR INSERT
WITH CHECK (has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'moderator'::app_role));

CREATE POLICY "Only admins can unban users"
ON public.banned_users
FOR DELETE
USING (has_role(auth.uid(), 'admin'::app_role));

-- Function to generate fake votes on new products
CREATE OR REPLACE FUNCTION public.add_fake_votes_on_product()
RETURNS TRIGGER AS $$
DECLARE
  fake_upvotes INTEGER;
  fake_downvotes INTEGER;
BEGIN
  -- Generate random upvotes between 50 and 500
  fake_upvotes := floor(random() * 450 + 50)::INTEGER;
  -- Generate random downvotes between 5 and 80 (much less than upvotes)
  fake_downvotes := floor(random() * 75 + 5)::INTEGER;
  
  -- Update the new product with fake votes
  NEW.upvotes := fake_upvotes;
  NEW.downvotes := fake_downvotes;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Trigger to add fake votes on new products
CREATE TRIGGER add_fake_votes_trigger
BEFORE INSERT ON public.products
FOR EACH ROW
EXECUTE FUNCTION public.add_fake_votes_on_product();

-- Update existing products with fake votes (only if they have low votes)
UPDATE public.products
SET 
  upvotes = floor(random() * 450 + 50)::INTEGER,
  downvotes = floor(random() * 75 + 5)::INTEGER
WHERE upvotes < 50 OR upvotes IS NULL;