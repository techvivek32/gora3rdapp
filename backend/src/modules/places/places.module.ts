import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { PlacesController } from './places.controller';
import { PlacesService } from './places.service';
import { RouteCache, RouteCacheSchema } from '../../database/schemas/route-cache.schema';

@Module({
  imports: [MongooseModule.forFeature([{ name: RouteCache.name, schema: RouteCacheSchema }])],
  controllers: [PlacesController],
  providers: [PlacesService],
  exports: [PlacesService],
})
export class PlacesModule {}
