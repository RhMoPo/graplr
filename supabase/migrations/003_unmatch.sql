-- Allow users to delete matches they are part of
CREATE POLICY "Users can delete their own matches"
  ON matches FOR DELETE
  TO authenticated
  USING (user1_id = auth.uid() OR user2_id = auth.uid());

-- Allow users to delete messages from their matches (for cleanup)
CREATE POLICY "Users can delete messages from their matches"
  ON messages FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM matches
      WHERE matches.id = match_id
        AND (matches.user1_id = auth.uid() OR matches.user2_id = auth.uid())
    )
  );
