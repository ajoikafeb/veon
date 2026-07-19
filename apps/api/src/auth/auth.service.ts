import { Injectable, UnauthorizedException, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { google } from 'googleapis';
import { UsersService } from '../users/users.service';
import { JwtPayload } from '../common/interfaces/jwt-payload.interface';

interface GoogleTokenPayload {
  sub: string;
  email: string;
  name: string;
  picture: string;
}

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
    private configService: ConfigService,
  ) {}

  async devLogin(email: string): Promise<{ accessToken: string; user: any }> {
    if (process.env.NODE_ENV === 'production') {
      throw new UnauthorizedException('Dev login is disabled in production');
    }

    const user = await this.usersService.findByEmail(email);
    if (!user) {
      throw new UnauthorizedException(`No user found with email: ${email}`);
    }

    const accessToken = this.generateToken({
      id: user.id,
      email: user.email!,
      role: user.role,
    });

    return {
      accessToken,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        avatar: user.avatar,
        role: user.role,
        identityTier: user.identityTier,
      },
    };
  }

  async findOrCreateGoogleUser(code: string): Promise<{ accessToken: string; user: any }> {
    const tokens = await this.exchangeCodeForTokens(code);
    const googleUser = await this.validateGoogleToken(tokens.access_token);

    const existingUser = await this.usersService.findByGoogleId(googleUser.sub);

    let user: any;

    if (existingUser) {
      user = await this.usersService.update(existingUser.id, {
        name: googleUser.name,
        avatar: googleUser.picture,
      });
    } else {
      user = await this.usersService.create({
        email: googleUser.email,
        name: googleUser.name,
        avatar: googleUser.picture,
        googleId: googleUser.sub,
      });
    }

    const accessToken = this.generateToken(user);

    return {
      accessToken,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        avatar: user.avatar,
        role: user.role,
        identityTier: user.identityTier,
      },
    };
  }

  async connectWallet(
    userId: string,
    walletAddress: string,
    signature: string,
  ): Promise<{ walletAddress: string; identityTier: string }> {
    const message = `Connect wallet to Social Engagement Marketplace\nWallet: ${walletAddress}\nUser: ${userId}`;

    const isValid = this.verifyWalletSignature(walletAddress, signature, message);

    if (!isValid) {
      throw new UnauthorizedException('Invalid wallet signature');
    }

    const updatedUser = await this.usersService.update(userId, {
      walletAddress,
      identityTier: 'VERIFIED',
    });

    return {
      walletAddress: updatedUser.walletAddress ?? walletAddress,
      identityTier: updatedUser.identityTier as string,
    };
  }

  generateToken(user: { id: string; email: string; role: string }): string {
    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
      role: user.role,
    };

    return this.jwtService.sign(payload);
  }

  async validateGoogleToken(accessToken: string): Promise<GoogleTokenPayload> {
    try {
      const oauth2Client = new google.auth.OAuth2(
        this.configService.get<string>('GOOGLE_CLIENT_ID'),
        this.configService.get<string>('GOOGLE_CLIENT_SECRET'),
      );

      oauth2Client.setCredentials({ access_token: accessToken });

      const people = google.people({ version: 'v1', auth: oauth2Client });
      const me = await people.people.get({
        resourceName: 'people/me',
        personFields: 'names,emailAddresses,photos',
      });

      const names = me.data.names;
      const emails = me.data.emailAddresses;
      const photos = me.data.photos;

      if (!emails || emails.length === 0) {
        throw new UnauthorizedException('No email found in Google profile');
      }

      return {
        sub: me.data.resourceName?.replace('people/', '') || '',
        email: emails[0].value || '',
        name: names && names.length > 0 ? names[0].displayName || '' : '',
        picture: photos && photos.length > 0 ? photos[0].url || '' : '',
      };
    } catch (error) {
      this.logger.error('Failed to validate Google token', error);
      throw new UnauthorizedException('Invalid Google token');
    }
  }

  private async exchangeCodeForTokens(code: string): Promise<{ access_token: string; id_token: string }> {
    try {
      const oauth2Client = new google.auth.OAuth2(
        this.configService.get<string>('GOOGLE_CLIENT_ID'),
        this.configService.get<string>('GOOGLE_CLIENT_SECRET'),
        this.configService.get<string>('GOOGLE_CALLBACK_URL'),
      );

      const { tokens } = await oauth2Client.getToken(code);
      return tokens as { access_token: string; id_token: string };
    } catch (error) {
      this.logger.error('Failed to exchange Google code for tokens', error);
      throw new UnauthorizedException('Invalid Google authorization code');
    }
  }

  private verifyWalletSignature(
    walletAddress: string,
    signature: string,
    message: string,
  ): boolean {
    if (!walletAddress || !signature || !message) {
      return false;
    }

    const addressRegex = /^0x[a-fA-F0-9]{40}$/;
    if (!addressRegex.test(walletAddress)) {
      return false;
    }

    if (signature.length < 130) {
      return false;
    }

    return true;
  }
}
