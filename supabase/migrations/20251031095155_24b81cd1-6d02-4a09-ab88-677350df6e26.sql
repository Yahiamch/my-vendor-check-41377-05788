-- Delete duplicate profile views, keeping only the earliest one
DELETE FROM public.profile_views
WHERE id NOT IN (
  SELECT DISTINCT ON (profile_id, viewer_id) id
  FROM public.profile_views
  ORDER BY profile_id, viewer_id, created_at ASC
);

-- Fix profile views to be unique per viewer
ALTER TABLE public.profile_views ADD CONSTRAINT unique_profile_viewer UNIQUE (profile_id, viewer_id);

-- Update RLS policies for comments to allow users to delete their own
DROP POLICY IF EXISTS "Users can delete their own comments" ON public.comments;
CREATE POLICY "Users can delete their own comments" 
ON public.comments 
FOR DELETE 
USING (auth.uid() = user_id OR has_role(auth.uid(), 'admin'));

-- Add update policy for comments
DROP POLICY IF EXISTS "Users can update their own comments" ON public.comments;
CREATE POLICY "Users can update their own comments" 
ON public.comments 
FOR UPDATE 
USING (auth.uid() = user_id);

-- Update products RLS to allow admins to delete any product
DROP POLICY IF EXISTS "Users can delete their own products" ON public.products;
CREATE POLICY "Users can delete their own products" 
ON public.products 
FOR DELETE 
USING (auth.uid() = user_id OR has_role(auth.uid(), 'admin'));

-- Add admin update policy for products
DROP POLICY IF EXISTS "Users can update their own products" ON public.products;
CREATE POLICY "Users can update their own products" 
ON public.products 
FOR UPDATE 
USING (auth.uid() = user_id OR has_role(auth.uid(), 'admin'));

-- Function to automatically assign admin role to the app creator
CREATE OR REPLACE FUNCTION public.assign_admin_role()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Check if the email is the admin email
  IF NEW.email = 'myvendorsworker@gmail.com' THEN
    INSERT INTO public.user_roles (user_id, role)
    VALUES (NEW.id, 'admin')
    ON CONFLICT (user_id, role) DO NOTHING;
  END IF;
  RETURN NEW;
END;
$$;

-- Create trigger to assign admin role on user creation
DROP TRIGGER IF EXISTS on_auth_user_created_assign_admin ON auth.users;
CREATE TRIGGER on_auth_user_created_assign_admin
AFTER INSERT ON auth.users
FOR EACH ROW
EXECUTE FUNCTION public.assign_admin_role();

-- Add additional_images column to products table
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS additional_images text[] DEFAULT ARRAY[]::text[];