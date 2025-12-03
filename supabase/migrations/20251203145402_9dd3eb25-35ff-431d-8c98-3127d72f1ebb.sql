-- Create trigger to notify followers when influencers post
CREATE OR REPLACE FUNCTION public.notify_followers_on_influencer_post()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  is_influencer BOOLEAN;
  follower_record RECORD;
  poster_username TEXT;
BEGIN
  -- Check if the poster is an influencer
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles 
    WHERE user_id = NEW.user_id AND role = 'influencer'
  ) INTO is_influencer;
  
  IF is_influencer THEN
    -- Get the poster's username
    SELECT username INTO poster_username FROM public.profiles WHERE id = NEW.user_id;
    
    -- Notify all followers
    FOR follower_record IN 
      SELECT follower_id FROM public.follows WHERE following_id = NEW.user_id
    LOOP
      INSERT INTO public.notifications (user_id, type, title, message, link)
      VALUES (
        follower_record.follower_id,
        'new_post',
        'Nouveau post !',
        poster_username || ' a partagé un nouveau produit',
        '/product/' || NEW.id
      );
    END LOOP;
  END IF;
  
  RETURN NEW;
END;
$$;

-- Create the trigger
DROP TRIGGER IF EXISTS on_influencer_post ON public.products;
CREATE TRIGGER on_influencer_post
  AFTER INSERT ON public.products
  FOR EACH ROW
  EXECUTE FUNCTION public.notify_followers_on_influencer_post();