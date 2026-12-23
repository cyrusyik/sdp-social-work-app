import React from 'react';
import { Pressable, StyleSheet, View} from 'react-native';
import { theme } from '@/theme/theme';
import { AppText } from '@/components/ui/atoms/AppText';
import { Icon } from '@/components/ui/atoms/Icon';

type ProfileRowConst = {
  title: string;
  content?: string;
  onPress?: ()=>void;
};

export const ProfileRow = ({title, content, onPress}:ProfileRowConst) => {
  const body = (
    <>
      <AppText preset='body1Bold'>{title}</AppText>
      <View style={{flexDirection: 'row', gap: theme.spacing.sm}}>
        {content ? (
          <AppText preset='body1' style={{color: theme.colors.secondaryText}}>{content}</AppText>
        ) : null}
        {onPress ? (
          <Icon name='ChevronRightIcon' variant='mini'/>
        ) : null}
      </View>
    </>
  );

  if (!onPress) {
    return <View style={styles.container}>{body}</View>;
  }
  return (
    <Pressable onPress={onPress} accessibilityRole='button' style={({ pressed }) => [styles.container, pressed && styles.pressed]}>{body}</Pressable>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    height: 64,
    alignItems: 'center',
  },
  pressed: { opacity: 0.6 },
});

export default ProfileRow;