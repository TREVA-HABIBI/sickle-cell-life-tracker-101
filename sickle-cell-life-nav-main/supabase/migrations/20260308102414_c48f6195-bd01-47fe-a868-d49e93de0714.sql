
-- Fix ALL tables: drop restrictive policies and recreate as permissive

-- ========== counseling_messages ==========
DROP POLICY IF EXISTS "Patients can view their messages" ON public.counseling_messages;
DROP POLICY IF EXISTS "Patients can send messages" ON public.counseling_messages;
DROP POLICY IF EXISTS "Hospital staff can view their messages" ON public.counseling_messages;
DROP POLICY IF EXISTS "Hospital staff can send messages" ON public.counseling_messages;
DROP POLICY IF EXISTS "Admins can manage all messages" ON public.counseling_messages;

CREATE POLICY "Patients can view their messages" ON public.counseling_messages FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM appointments WHERE appointments.id = counseling_messages.appointment_id AND appointments.patient_id = auth.uid()));
CREATE POLICY "Patients can send messages" ON public.counseling_messages FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = sender_id AND EXISTS (SELECT 1 FROM appointments WHERE appointments.id = counseling_messages.appointment_id AND appointments.patient_id = auth.uid()));
CREATE POLICY "Hospital staff can view their messages" ON public.counseling_messages FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM appointments JOIN hospitals ON hospitals.id = appointments.hospital_id WHERE appointments.id = counseling_messages.appointment_id AND hospitals.submitted_by = auth.uid()));
CREATE POLICY "Hospital staff can send messages" ON public.counseling_messages FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = sender_id AND EXISTS (SELECT 1 FROM appointments JOIN hospitals ON hospitals.id = appointments.hospital_id WHERE appointments.id = counseling_messages.appointment_id AND hospitals.submitted_by = auth.uid()));
CREATE POLICY "Admins can manage all messages" ON public.counseling_messages FOR ALL TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role));

-- ========== referrals ==========
DROP POLICY IF EXISTS "Patients can view their own referrals" ON public.referrals;
DROP POLICY IF EXISTS "Patients can create referrals" ON public.referrals;
DROP POLICY IF EXISTS "Hospital staff can view their referrals" ON public.referrals;
DROP POLICY IF EXISTS "Hospital staff can update their referrals" ON public.referrals;
DROP POLICY IF EXISTS "Admins can manage all referrals" ON public.referrals;

CREATE POLICY "Patients can view their own referrals" ON public.referrals FOR SELECT TO authenticated
  USING (auth.uid() = patient_id);
CREATE POLICY "Patients can create referrals" ON public.referrals FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = patient_id);
CREATE POLICY "Hospital staff can view their referrals" ON public.referrals FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM hospitals WHERE hospitals.id = referrals.hospital_id AND hospitals.submitted_by = auth.uid()));
CREATE POLICY "Hospital staff can update their referrals" ON public.referrals FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM hospitals WHERE hospitals.id = referrals.hospital_id AND hospitals.submitted_by = auth.uid()));
CREATE POLICY "Admins can manage all referrals" ON public.referrals FOR ALL TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role));

-- ========== counseling_subscriptions ==========
DROP POLICY IF EXISTS "Users can view their own subscriptions" ON public.counseling_subscriptions;
DROP POLICY IF EXISTS "Users can insert their own subscriptions" ON public.counseling_subscriptions;
DROP POLICY IF EXISTS "Admins can manage all subscriptions" ON public.counseling_subscriptions;

CREATE POLICY "Users can view their own subscriptions" ON public.counseling_subscriptions FOR SELECT TO authenticated
  USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own subscriptions" ON public.counseling_subscriptions FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Admins can manage all subscriptions" ON public.counseling_subscriptions FOR ALL TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role));

-- ========== profiles ==========
DROP POLICY IF EXISTS "Users can view their own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can insert their own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can update their own profile" ON public.profiles;
DROP POLICY IF EXISTS "Admins can view all profiles" ON public.profiles;
DROP POLICY IF EXISTS "Hospital staff can view patient profiles for their appointments" ON public.profiles;

CREATE POLICY "Users can view their own profile" ON public.profiles FOR SELECT TO authenticated
  USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own profile" ON public.profiles FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own profile" ON public.profiles FOR UPDATE TO authenticated
  USING (auth.uid() = user_id);
CREATE POLICY "Admins can view all profiles" ON public.profiles FOR SELECT TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Hospital staff can view patient profiles for their appointments" ON public.profiles FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM appointments JOIN hospitals ON hospitals.id = appointments.hospital_id WHERE appointments.patient_id = profiles.user_id AND hospitals.submitted_by = auth.uid()));

-- ========== hospitals ==========
DROP POLICY IF EXISTS "Anyone can view verified hospitals" ON public.hospitals;
DROP POLICY IF EXISTS "Hospital staff can view their hospital" ON public.hospitals;
DROP POLICY IF EXISTS "Hospital staff can update their hospital" ON public.hospitals;
DROP POLICY IF EXISTS "Authenticated users can register hospitals" ON public.hospitals;
DROP POLICY IF EXISTS "Admins can manage all hospitals" ON public.hospitals;

CREATE POLICY "Anyone can view verified hospitals" ON public.hospitals FOR SELECT TO authenticated
  USING (is_verified = true AND is_active = true);
CREATE POLICY "Hospital staff can view their hospital" ON public.hospitals FOR SELECT TO authenticated
  USING (submitted_by = auth.uid());
CREATE POLICY "Hospital staff can update their hospital" ON public.hospitals FOR UPDATE TO authenticated
  USING (submitted_by = auth.uid());
CREATE POLICY "Authenticated users can register hospitals" ON public.hospitals FOR INSERT TO authenticated
  WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "Admins can manage all hospitals" ON public.hospitals FOR ALL TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role));

-- ========== articles ==========
DROP POLICY IF EXISTS "Anyone can view published articles" ON public.articles;
DROP POLICY IF EXISTS "Admins can manage all articles" ON public.articles;

CREATE POLICY "Anyone can view published articles" ON public.articles FOR SELECT TO authenticated
  USING (is_published = true);
CREATE POLICY "Admins can manage all articles" ON public.articles FOR ALL TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role));

-- ========== activity_logs ==========
DROP POLICY IF EXISTS "Admins can view all activity logs" ON public.activity_logs;
DROP POLICY IF EXISTS "Authenticated users can insert logs" ON public.activity_logs;
DROP POLICY IF EXISTS "Admins can manage all activity logs" ON public.activity_logs;

CREATE POLICY "Admins can view all activity logs" ON public.activity_logs FOR SELECT TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Authenticated users can insert logs" ON public.activity_logs FOR INSERT TO authenticated
  WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "Admins can manage all activity logs" ON public.activity_logs FOR ALL TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role));

-- ========== community_posts ==========
DROP POLICY IF EXISTS "Anyone authenticated can view non-hidden posts" ON public.community_posts;
DROP POLICY IF EXISTS "Admins can view all posts" ON public.community_posts;
DROP POLICY IF EXISTS "Users can create posts" ON public.community_posts;
DROP POLICY IF EXISTS "Users can update own posts" ON public.community_posts;
DROP POLICY IF EXISTS "Users can delete own posts" ON public.community_posts;
DROP POLICY IF EXISTS "Admins can manage all posts" ON public.community_posts;

CREATE POLICY "Anyone authenticated can view non-hidden posts" ON public.community_posts FOR SELECT TO authenticated
  USING (is_hidden = false);
CREATE POLICY "Admins can view all posts" ON public.community_posts FOR SELECT TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Users can create posts" ON public.community_posts FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own posts" ON public.community_posts FOR UPDATE TO authenticated
  USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own posts" ON public.community_posts FOR DELETE TO authenticated
  USING (auth.uid() = user_id);
CREATE POLICY "Admins can manage all posts" ON public.community_posts FOR ALL TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role));

-- ========== community_comments ==========
DROP POLICY IF EXISTS "Anyone authenticated can view comments" ON public.community_comments;
DROP POLICY IF EXISTS "Users can create comments" ON public.community_comments;
DROP POLICY IF EXISTS "Users can delete own comments" ON public.community_comments;
DROP POLICY IF EXISTS "Admins can manage all comments" ON public.community_comments;

CREATE POLICY "Anyone authenticated can view comments" ON public.community_comments FOR SELECT TO authenticated
  USING (true);
CREATE POLICY "Users can create comments" ON public.community_comments FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can delete own comments" ON public.community_comments FOR DELETE TO authenticated
  USING (auth.uid() = user_id);
CREATE POLICY "Admins can manage all comments" ON public.community_comments FOR ALL TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role));

-- ========== community_likes ==========
DROP POLICY IF EXISTS "Users can manage own likes" ON public.community_likes;
DROP POLICY IF EXISTS "Anyone authenticated can view likes" ON public.community_likes;
DROP POLICY IF EXISTS "Users can remove own likes" ON public.community_likes;

CREATE POLICY "Users can manage own likes" ON public.community_likes FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Anyone authenticated can view likes" ON public.community_likes FOR SELECT TO authenticated
  USING (true);
CREATE POLICY "Users can remove own likes" ON public.community_likes FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

-- ========== community_reports ==========
DROP POLICY IF EXISTS "Users can create reports" ON public.community_reports;
DROP POLICY IF EXISTS "Admins can view all reports" ON public.community_reports;
DROP POLICY IF EXISTS "Admins can manage reports" ON public.community_reports;

CREATE POLICY "Users can create reports" ON public.community_reports FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Admins can view all reports" ON public.community_reports FOR SELECT TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admins can manage reports" ON public.community_reports FOR ALL TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role));

-- ========== hospital_commissions ==========
DROP POLICY IF EXISTS "Admins can manage all commissions" ON public.hospital_commissions;
DROP POLICY IF EXISTS "Hospital staff can view their commissions" ON public.hospital_commissions;

CREATE POLICY "Admins can manage all commissions" ON public.hospital_commissions FOR ALL TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Hospital staff can view their commissions" ON public.hospital_commissions FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM hospitals WHERE hospitals.id = hospital_commissions.hospital_id AND hospitals.submitted_by = auth.uid()));

-- ========== screening_results ==========
DROP POLICY IF EXISTS "Users can view their own results" ON public.screening_results;
DROP POLICY IF EXISTS "Users can insert their own results" ON public.screening_results;
DROP POLICY IF EXISTS "Admins can view all results" ON public.screening_results;

CREATE POLICY "Users can view their own results" ON public.screening_results FOR SELECT TO authenticated
  USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own results" ON public.screening_results FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Admins can view all results" ON public.screening_results FOR SELECT TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role));

-- ========== user_roles ==========
DROP POLICY IF EXISTS "Users can view their own roles" ON public.user_roles;
DROP POLICY IF EXISTS "Admins can manage all roles" ON public.user_roles;
DROP POLICY IF EXISTS "Users can insert their own roles" ON public.user_roles;
DROP POLICY IF EXISTS "Users can delete their own roles" ON public.user_roles;

CREATE POLICY "Users can view their own roles" ON public.user_roles FOR SELECT TO authenticated
  USING (auth.uid() = user_id);
CREATE POLICY "Admins can manage all roles" ON public.user_roles FOR ALL TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Users can insert their own roles" ON public.user_roles FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can delete their own roles" ON public.user_roles FOR DELETE TO authenticated
  USING (auth.uid() = user_id);
